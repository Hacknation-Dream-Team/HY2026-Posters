import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Printer,
  Download,
  Loader2,
  Navigation,
  LayoutTemplate,
  Sliders,
  Trash2,
  Database,
  FileCode2,
  Check,
  AlertCircle,
  Palette,
} from 'lucide-react';
import type { CustomTemplateSchema, PosterConfig, PosterTemplateId, PushpinState } from '../types/poster';
import { POSTER_TEMPLATES, getTemplateMeta } from '../constants/templates';
import { searchAddress, type GeocodeResult } from '../services/geocodingService';
import { TemplateEditorPanel } from './TemplateEditorPanel';

interface ControlSidebarProps {
  config: PosterConfig;
  setConfig: React.Dispatch<React.SetStateAction<PosterConfig>>;
  pushpin: PushpinState | null;
  onSelectCoordinates: (lat: number, lng: number, addressText?: string, zoom?: number) => void;
  onRemovePin: () => void;
  onPrint: () => void;
  onDownloadPdf: () => void;
  isGeneratingPdf: boolean;
  dbStatus: {
    state: 'loading' | 'ready' | 'error';
    count: number;
    sourceModified?: string | null;
    govUpdateAvailable?: boolean;
    error?: string;
  };
  onOpenEditorAnalysis: () => void;
  savedCustomTemplates: CustomTemplateSchema[];
  activeCustomTemplate: CustomTemplateSchema;
  onSelectCustomTemplate: (id: string) => void;
  onUpdateActiveCustomTemplate: (updater: (prev: CustomTemplateSchema) => CustomTemplateSchema) => void;
  onCreateNewCustomTemplate: (preset?: CustomTemplateSchema) => void;
  onDeleteActiveCustomTemplate: () => void;
  onImportCustomTemplate: (schema: CustomTemplateSchema) => void;
}

const QUICK_CITIES = [
  { label: 'Poznań, Centrum', lat: 52.4064, lng: 16.9299, address: 'Poznań, Śródmieście' },
  { label: 'Warszawa, Śródmieście', lat: 52.2297, lng: 21.0122, address: 'ul. Marszałkowska 100, Warszawa' },
  { label: 'Kraków, Rynek', lat: 50.0619, lng: 19.9369, address: 'Rynek Główny, Kraków' },
  { label: 'Wrocław, Rynek', lat: 51.11, lng: 17.032, address: 'Rynek, Wrocław' },
  { label: 'Gdańsk, Długa', lat: 54.3497, lng: 18.6534, address: 'ul. Długa, Gdańsk' },
];

export const ControlSidebar: React.FC<ControlSidebarProps> = ({
  config,
  setConfig,
  pushpin,
  onSelectCoordinates,
  onRemovePin,
  onPrint,
  onDownloadPdf,
  isGeneratingPdf,
  dbStatus,
  onOpenEditorAnalysis,
  savedCustomTemplates,
  activeCustomTemplate,
  onSelectCustomTemplate,
  onUpdateActiveCustomTemplate,
  onCreateNewCustomTemplate,
  onDeleteActiveCustomTemplate,
  onImportCustomTemplate,
}) => {
  const [activeTab, setActiveTab] = useState<'location' | 'templates' | 'customize' | 'editor'>('location');
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodeResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const activeMeta = getTemplateMeta(config.templateId);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setIsSearching(true);
    setSearchError(null);
    try {
      const results = await searchAddress(trimmed);
      if (results.length === 0) {
        setSearchError('Nie znaleziono podanej lokalizacji.');
        setSuggestions([]);
      } else if (results.length === 1) {
        const first = results[0];
        onSelectCoordinates(first.lat, first.lng, first.shortAddress || trimmed, 16);
        setSuggestions([]);
      } else {
        setSuggestions(results);
      }
    } catch (err) {
      console.warn(err);
      setSearchError('Błąd połączenia z geokoderem OSM Nominatim. Możesz też kliknąć bezpośrednio na mapie.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleUseGps = () => {
    if (!('geolocation' in navigator)) {
      setSearchError('Twoja przeglądarka nie obsługuje geolokalizacji GPS.');
      return;
    }
    setIsSearching(true);
    setSearchError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsSearching(false);
        onSelectCoordinates(pos.coords.latitude, pos.coords.longitude, undefined, 16);
      },
      () => {
        setIsSearching(false);
        setSearchError('Brak dostępu do GPS. Wpisz adres lub wskaż miejsce na mapie.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <aside className="no-print w-full md:w-[390px] lg:w-[420px] flex-shrink-0 bg-slate-900 text-slate-100 flex flex-col h-full border-b-4 md:border-b-0 md:border-r-4 border-red-600 shadow-2xl z-20">
      {/* HEADER */}
      <div className="p-5 pb-4 border-b border-slate-800">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold uppercase tracking-wide text-white leading-tight">
              Generator map schronów
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              100% frontend (działa na GitHub Pages bez serwera)
            </p>
          </div>
          <span
            title={
              dbStatus.sourceModified
                ? `Źródło: dane.gov.pl (${new Date(dbStatus.sourceModified).toLocaleDateString('pl-PL')})`
                : 'Lokalna baza obiektów ochronnych'
            }
            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-300 flex-shrink-0"
          >
            <Database className="w-3 h-3 text-emerald-400" />
            {dbStatus.state === 'loading' && 'Ładowanie...'}
            {dbStatus.state === 'ready' && `${dbStatus.count.toLocaleString('pl-PL')}`}
            {dbStatus.state === 'error' && 'Błąd bazy'}
          </span>
        </div>

        {dbStatus.state === 'ready' && dbStatus.sourceModified && (
          <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between gap-2">
            <span>
              Baza rządowa (dane.gov.pl):{' '}
              <strong className="text-slate-200">
                {new Date(dbStatus.sourceModified).toLocaleDateString('pl-PL')}
              </strong>
            </span>
            {dbStatus.govUpdateAvailable && (
              <span className="text-amber-300 font-semibold">Dostępna nowsza w API</span>
            )}
          </div>
        )}

        {dbStatus.state === 'error' && (
          <div className="mt-2 p-2 rounded bg-red-950/70 border border-red-700 text-red-200 text-[11px] flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{dbStatus.error}</span>
          </div>
        )}

        {/* TABS */}
        <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl mt-4 border border-slate-800 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('location')}
            className={`py-2 px-1.5 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'location'
                ? 'bg-red-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Adres</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className={`py-2 px-1.5 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'templates'
                ? 'bg-red-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span>Szablony</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('customize')}
            className={`py-2 px-1.5 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'customize'
                ? 'bg-red-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Opcje</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('editor');
              setConfig((prev) => ({ ...prev, templateId: 'custom-editor' }));
            }}
            className={`py-2 px-1.5 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer ${
              activeTab === 'editor'
                ? 'bg-violet-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Edytor</span>
          </button>
        </div>
      </div>

      {/* SCROLLABLE BODY */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {activeTab === 'location' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-300 mb-1.5">
                1. Podaj adres budynku (lub wsp. lat, lng):
              </label>
              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="np. Poznań, Warszawska 10"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-red-500 text-sm text-white placeholder-slate-500"
                />
                <button
                  type="submit"
                  disabled={isSearching}
                  aria-label="Szukaj adresu"
                  className="bg-red-600 hover:bg-red-700 disabled:opacity-50 px-3.5 py-2 rounded-lg text-white font-bold transition flex items-center justify-center cursor-pointer"
                >
                  {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </button>
              </form>
              {searchError && <p className="text-xs text-red-400 mt-1.5">{searchError}</p>}

              {suggestions.length > 0 && (
                <div className="mt-2 bg-slate-950 border border-slate-700 rounded-lg overflow-hidden divide-y divide-slate-800">
                  {suggestions.map((item, idx) => (
                    <button
                      key={`${item.lat}-${item.lng}-${idx}`}
                      type="button"
                      onClick={() => {
                        onSelectCoordinates(item.lat, item.lng, item.shortAddress, 16);
                        setQuery(item.shortAddress);
                        setSuggestions([]);
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                      <span className="truncate">{item.displayName}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between bg-slate-800/70 p-3 rounded-lg border border-slate-700">
              <div className="text-xs text-slate-300 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Pobierz z GPS urządzenia</span>
              </div>
              <button
                type="button"
                onClick={handleUseGps}
                disabled={isSearching}
                className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-md transition cursor-pointer"
              >
                Użyj GPS
              </button>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-400 mb-2">Szybki wybór lokalizacji:</div>
              <div className="grid grid-cols-2 gap-2">
                {QUICK_CITIES.map((city) => (
                  <button
                    key={city.label}
                    type="button"
                    onClick={() => {
                      setQuery(city.address);
                      onSelectCoordinates(city.lat, city.lng, city.address, 15);
                    }}
                    className="text-left text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-2 rounded-lg text-slate-200 truncate transition cursor-pointer"
                  >
                    📍 {city.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 bg-slate-800/60 rounded-lg border border-slate-700 text-xs text-slate-400 space-y-1.5">
              <div className="font-bold text-slate-200">2. Postaw pinezkę na mapie</div>
              <p>
                <strong className="text-slate-300">Przesuwanie mapy:</strong> przytrzymaj lewy przycisk myszy i przeciągnij.
              </p>
              <p>
                <strong className="text-slate-300">Stawianie pinezki:</strong> kliknij lewym przyciskiem myszy na mapie w dokładnym miejscu wywieszenia plakatu.
              </p>
              {pushpin && (
                <button
                  type="button"
                  onClick={onRemovePin}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs text-red-300 hover:text-red-200 bg-red-950/60 border border-red-800 px-2.5 py-1 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Usuń aktualną pinezkę
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="space-y-3">
            <div className="text-xs text-slate-400">
              Wybierz spośród szablonu domyślnego oraz 5 propozycji zaprojektowanych zgodnie z zasadami druku A4 i komunikacji kryzysowej:
            </div>

            <div className="space-y-2.5">
              {POSTER_TEMPLATES.map((tmpl) => {
                const isSelected = config.templateId === tmpl.id;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({
                        ...prev,
                        templateId: tmpl.id as PosterTemplateId,
                      }))
                    }
                    className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                      isSelected
                        ? 'bg-slate-800 border-red-500 ring-1 ring-red-500/60 shadow-lg'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full flex-shrink-0 border border-white/30"
                          style={{ backgroundColor: tmpl.accentHex }}
                        />
                        <span className="font-bold text-xs text-white truncate">{tmpl.name}</span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded flex-shrink-0 ${
                          isSelected ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1">
                            <Check className="w-2.5 h-2.5" /> Aktywny
                          </span>
                        ) : (
                          tmpl.badge
                        )}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1.5 leading-snug">{tmpl.shortDesc}</p>
                    <p className="text-[10px] text-slate-400 mt-1 italic">
                      Zasada druku: {tmpl.printPrinciple}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'customize' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-300">Teksty plakatu</span>
              <button
                type="button"
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    title: '',
                    subtitle: '',
                  }))
                }
                className="text-[11px] text-red-400 hover:text-red-300 underline cursor-pointer"
              >
                Przywróć domyślne dla szablonu
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Nagłówek główny (opcjonalnie):
              </label>
              <input
                type="text"
                value={config.title}
                onChange={(e) => setConfig((prev) => ({ ...prev, title: e.target.value }))}
                placeholder={activeMeta.defaultTitle}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Podtytuł (opcjonalnie):
              </label>
              <input
                type="text"
                value={config.subtitle}
                onChange={(e) => setConfig((prev) => ({ ...prev, subtitle: e.target.value }))}
                placeholder={activeMeta.defaultSubtitle}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Oznaczenie budynku / klatki:
              </label>
              <input
                type="text"
                value={config.buildingLabel}
                onChange={(e) => setConfig((prev) => ({ ...prev, buildingLabel: e.target.value }))}
                placeholder="np. Budynek 14B, Klatka II"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Punkt zbiórki sąsiedzkiej:
              </label>
              <input
                type="text"
                value={config.assemblyPoint}
                onChange={(e) => setConfig((prev) => ({ ...prev, assemblyPoint: e.target.value }))}
                placeholder="np. Dziedziniec przy bramie głównej"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Uwagi lokalne (np. klucze, zarządca):
              </label>
              <textarea
                rows={2}
                value={config.localNote}
                onChange={(e) => setConfig((prev) => ({ ...prev, localNote: e.target.value }))}
                placeholder="np. Klucze do zejścia piwnicznego u dozorcy (lok. 2)."
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500"
              />
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
              <div className="text-[11px] font-bold uppercase text-slate-300">Widoczne elementy</div>
              {[
                { key: 'showQrCode', label: 'Kod QR nawigacji (OSM)' },
                { key: 'showWalkTime', label: 'Szacowany czas marszu (~min)' },
                { key: 'showAvailability', label: 'Dostępność obiektu (Całodobowa / Na żądanie)' },
                { key: 'showInstructions', label: 'Kroki bezpieczeństwa przed wyjściem' },
                { key: 'showSirenGuide', label: 'Legenda sygnałów syren alarmowych' },
              ].map((opt) => (
                <label key={opt.key} className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                  <span>{opt.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(config[opt.key as keyof PosterConfig])}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        [opt.key]: e.target.checked,
                      }))
                    }
                    className="rounded border-slate-600 bg-slate-800 text-red-600 focus:ring-red-500"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'editor' && (
          <TemplateEditorPanel
            savedTemplates={savedCustomTemplates}
            activeSchema={activeCustomTemplate}
            onSelectSaved={(id) => {
              onSelectCustomTemplate(id);
              setConfig((prev) => ({ ...prev, templateId: 'custom-editor' }));
            }}
            onUpdateActive={onUpdateActiveCustomTemplate}
            onCreateNew={onCreateNewCustomTemplate}
            onDeleteActive={onDeleteActiveCustomTemplate}
            onImportSchema={onImportCustomTemplate}
          />
        )}
      </div>

      {/* FOOTER ACTIONS */}
      <div className="p-5 pt-4 border-t border-slate-800 bg-slate-900 space-y-2.5">
        {!pushpin && (
          <p className="text-xs text-amber-400">
            Wybierz adres lub kliknij na mapie, aby postawić pinezkę i odblokować wydruk.
          </p>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!pushpin}
            onClick={onPrint}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-2.5 px-3 rounded-lg shadow flex items-center justify-center gap-2 text-xs transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Drukuj A4</span>
          </button>

          <button
            type="button"
            disabled={!pushpin || isGeneratingPdf}
            onClick={onDownloadPdf}
            className="bg-slate-700 hover:bg-slate-600 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-600 text-white font-bold py-2.5 px-3 rounded-lg shadow flex items-center justify-center gap-2 text-xs transition cursor-pointer"
          >
            {isGeneratingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{isGeneratingPdf ? 'Generuję...' : 'Pobierz PDF'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenEditorAnalysis}
          className="w-full text-[11px] text-slate-400 hover:text-slate-200 py-1.5 px-2 rounded border border-slate-800 hover:border-slate-700 flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <FileCode2 className="w-3.5 h-3.5 text-amber-400" />
          <span>Analiza techniczna: Edytor Szablonów</span>
        </button>
      </div>
    </aside>
  );
};
