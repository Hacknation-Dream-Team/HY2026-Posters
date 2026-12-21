import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Map as MapLibreMap } from 'maplibre-gl';
import type { CustomTemplateSchema, MapViewState, PosterConfig, PushpinState } from './types/poster';
import { DEFAULT_POSTER_CONFIG, POSTER_TEMPLATES } from './constants/templates';
import {
  CUSTOM_TEMPLATE_PRESETS,
  loadSavedCustomTemplates,
  saveCustomTemplates,
} from './constants/templateEditorPresets';
import {
  checkGovernmentDatasetStatus,
  findNearestShelters,
  loadShelterDatabase,
  type LoadedShelterDatabase,
} from './services/shelterService';
import { reverseGeocode } from './services/geocodingService';
import { exportPosterToPdf } from './services/pdfService';
import { ControlSidebar } from './components/ControlSidebar';
import { PosterPreview } from './components/PosterPreview';
import { TemplateEditorAnalysisModal } from './components/TemplateEditorAnalysisModal';
import { MapSlotProvider } from './components/MapSlotContext';
import { PersistentShelterMap } from './components/ShelterMap';

export default function App() {
  const [shelterDb, setShelterDb] = useState<LoadedShelterDatabase | null>(null);
  const [dbStatus, setDbStatus] = useState<{
    state: 'loading' | 'ready' | 'error';
    count: number;
    sourceModified?: string | null;
    govUpdateAvailable?: boolean;
    error?: string;
  }>({ state: 'loading', count: 0 });

  const [config, setConfig] = useState<PosterConfig>(DEFAULT_POSTER_CONFIG);
  const [savedCustomTemplates, setSavedCustomTemplates] = useState<CustomTemplateSchema[]>(() =>
    loadSavedCustomTemplates()
  );
  const [activeCustomId, setActiveCustomId] = useState<string>(
    () => loadSavedCustomTemplates()[0]?.id || CUSTOM_TEMPLATE_PRESETS[0].id
  );
  const [pushpin, setPushpin] = useState<PushpinState | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [flyTarget, setFlyTarget] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
    seq: number;
  } | null>(null);

  const viewStateRef = useRef<MapViewState>({
    center: [16.9299, 52.4064],
    zoom: 13,
  });
  const mapInstanceRef = useRef<MapLibreMap | null>(null);
  const posterContainerRef = useRef<HTMLDivElement | null>(null);
  const reverseGeoSeqRef = useRef(0);

  const [generatedDate] = useState(() => new Date().toLocaleDateString('pl-PL'));

  useEffect(() => {
    let active = true;
    loadShelterDatabase()
      .then((db) => {
        if (!active) return;
        setShelterDb(db);
        setDbStatus({
          state: 'ready',
          count: db.totalCount,
          sourceModified: db.sourceModified,
        });
        void checkGovernmentDatasetStatus(db.sourceModified).then((freshness) => {
          if (!active || !freshness) return;
          setDbStatus((prev) => ({
            ...prev,
            govUpdateAvailable: freshness.isNewerThanLocal,
          }));
        });
      })
      .catch((err) => {
        if (!active) return;
        console.error('Błąd ładowania bazy schronów:', err);
        setDbStatus({
          state: 'error',
          count: 0,
          error: err instanceof Error ? err.message : 'Nie udało się załadować lokalnej bazy schronów.',
        });
      });

    return () => {
      active = false;
    };
  }, []);

  const activeCustomTemplate = useMemo(
    () =>
      savedCustomTemplates.find((t) => t.id === activeCustomId) ||
      savedCustomTemplates[0] ||
      CUSTOM_TEMPLATE_PRESETS[0],
    [savedCustomTemplates, activeCustomId]
  );

  useEffect(() => {
    saveCustomTemplates(savedCustomTemplates);
  }, [savedCustomTemplates]);

  const handleUpdateActiveCustomTemplate = useCallback(
    (updater: (prev: CustomTemplateSchema) => CustomTemplateSchema) => {
      setSavedCustomTemplates((prevList) =>
        prevList.map((item) => (item.id === activeCustomTemplate.id ? updater(item) : item))
      );
      setConfig((prev) => ({ ...prev, templateId: 'custom-editor' }));
    },
    [activeCustomTemplate.id]
  );

  const handleCreateNewCustomTemplate = useCallback(
    (preset?: CustomTemplateSchema) => {
      const base = preset || activeCustomTemplate;
      const created: CustomTemplateSchema = {
        ...base,
        id: `custom-${Date.now()}`,
        name: `${base.name} (kopia)`,
      };
      setSavedCustomTemplates((prev) => [...prev, created]);
      setActiveCustomId(created.id);
      setConfig((prev) => ({ ...prev, templateId: 'custom-editor' }));
    },
    [activeCustomTemplate]
  );

  const handleDeleteActiveCustomTemplate = useCallback(() => {
    setSavedCustomTemplates((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((t) => t.id !== activeCustomTemplate.id);
      setActiveCustomId(next[0].id);
      return next;
    });
  }, [activeCustomTemplate.id]);

  const handleImportCustomTemplate = useCallback((schema: CustomTemplateSchema) => {
    setSavedCustomTemplates((prev) => [...prev, schema]);
    setActiveCustomId(schema.id);
    setConfig((prev) => ({ ...prev, templateId: 'custom-editor' }));
  }, []);

  const nearestShelters = useMemo(() => {
    if (!shelterDb || !pushpin) return [];
    return findNearestShelters(shelterDb, pushpin.lat, pushpin.lng, 3);
  }, [shelterDb, pushpin]);

  const placePin = useCallback((lat: number, lng: number, explicitAddress?: string, zoom?: number) => {
    const seq = ++reverseGeoSeqRef.current;

    if (zoom !== undefined) {
      setFlyTarget({ lat, lng, zoom, seq });
    }

    if (explicitAddress) {
      setPushpin({ lat, lng, address: explicitAddress, isResolvingAddress: false });
      return;
    }

    setPushpin({
      lat,
      lng,
      address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      isResolvingAddress: true,
    });

    reverseGeocode(lat, lng).then((resolved) => {
      if (reverseGeoSeqRef.current !== seq) return;
      setPushpin((prev) =>
        prev
          ? {
              ...prev,
              address: resolved,
              isResolvingAddress: false,
            }
          : null
      );
    });
  }, []);

  const handleRemovePin = useCallback(() => {
    reverseGeoSeqRef.current += 1;
    setPushpin(null);
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleDownloadPdf = useCallback(async () => {
    const container = posterContainerRef.current;
    if (!container || !pushpin) return;

    setIsGeneratingPdf(true);
    try {
      const map = mapInstanceRef.current;
      if (map) {
        await new Promise<void>((resolve) => {
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            resolve();
          };
          map.once('render', finish);
          map.triggerRepaint();
          setTimeout(finish, 300);
        });
      }

      const safeTemplate = config.templateId.replace(/[^a-z0-9-_]/gi, '_');
      await exportPosterToPdf(container, `Plakat_Schrony_${safeTemplate}.pdf`);
    } catch (err) {
      console.error('Błąd podczas generowania PDF:', err);
      alert('Nie udało się wygenerować pliku PDF. Sprawdź konsolę przeglądarki.');
    } finally {
      setIsGeneratingPdf(false);
    }
  }, [pushpin, config.templateId]);

  return (
    <MapSlotProvider mapRef={mapInstanceRef}>
      <PersistentShelterMap
        shelterDb={shelterDb}
        pushpin={pushpin}
        nearestShelters={nearestShelters}
        viewStateRef={viewStateRef}
        flyTarget={flyTarget}
        onPlacePin={(lat, lng) => placePin(lat, lng)}
      />
      <div className="flex flex-col md:flex-row h-screen w-full bg-slate-200 overflow-hidden print:block print:h-auto print:bg-white print:overflow-visible">
        <ControlSidebar
          config={config}
          setConfig={setConfig}
          pushpin={pushpin}
          onSelectCoordinates={(lat, lng, addr, zoom) => placePin(lat, lng, addr, zoom ?? 16)}
          onRemovePin={handleRemovePin}
          onPrint={handlePrint}
          onDownloadPdf={handleDownloadPdf}
          isGeneratingPdf={isGeneratingPdf}
          dbStatus={dbStatus}
          onOpenEditorAnalysis={() => setIsAnalysisOpen(true)}
          savedCustomTemplates={savedCustomTemplates}
          activeCustomTemplate={activeCustomTemplate}
          onSelectCustomTemplate={(id) => setActiveCustomId(id)}
          onUpdateActiveCustomTemplate={handleUpdateActiveCustomTemplate}
          onCreateNewCustomTemplate={handleCreateNewCustomTemplate}
          onDeleteActiveCustomTemplate={handleDeleteActiveCustomTemplate}
          onImportCustomTemplate={handleImportCustomTemplate}
        />

        <main className="poster-print-main flex-1 flex flex-col min-w-0 h-full bg-slate-300 overflow-hidden">
          {/* QUICK TEMPLATE SWITCHER BAR (HIDDEN IN PRINT) */}
          <div className="no-print bg-slate-900/95 border-b border-slate-700 px-4 py-2 flex items-center gap-2 overflow-x-auto flex-shrink-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex-shrink-0 mr-1">
              Szablon:
            </span>
            {POSTER_TEMPLATES.map((tmpl) => {
              const active = config.templateId === tmpl.id;
              return (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => setConfig((prev) => ({ ...prev, templateId: tmpl.id }))}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition cursor-pointer ${
                    active
                      ? 'bg-red-600 text-white shadow'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white/40"
                    style={{ backgroundColor: tmpl.accentHex }}
                  />
                  <span>{tmpl.name}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setConfig((prev) => ({ ...prev, templateId: 'custom-editor' }))}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition cursor-pointer ${
                config.templateId === 'custom-editor'
                  ? 'bg-violet-600 text-white shadow'
                  : 'bg-slate-800 text-violet-300 hover:bg-slate-700'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full border border-white/40"
                style={{ backgroundColor: activeCustomTemplate.theme.accentColor }}
              />
              <span>Własny: {activeCustomTemplate.name}</span>
            </button>
          </div>

          {/* SCALED A4 PREVIEW AREA */}
          <div className="flex-1 min-h-0 overflow-hidden print:overflow-visible">
            <PosterPreview
              posterContainerRef={posterContainerRef}
              config={config}
              customSchema={activeCustomTemplate}
              pushpin={pushpin}
              nearestShelters={nearestShelters}
              generatedDate={generatedDate}
            />
          </div>
        </main>

        <TemplateEditorAnalysisModal
          isOpen={isAnalysisOpen}
          onClose={() => setIsAnalysisOpen(false)}
        />
      </div>
    </MapSlotProvider>
  );
}
