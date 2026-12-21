import React, { useRef } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Plus,
  Trash2,
  Upload,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import type {
  CustomTemplateSchema,
  CustomTemplateSectionKey,
  StripeVariant,
} from '../types/poster';
import {
  ALL_CUSTOM_SECTIONS,
  CUSTOM_TEMPLATE_PRESETS,
  getContrastRatio,
  validateCustomTemplate,
} from '../constants/templateEditorPresets';

interface TemplateEditorPanelProps {
  savedTemplates: CustomTemplateSchema[];
  activeSchema: CustomTemplateSchema;
  onSelectSaved: (id: string) => void;
  onUpdateActive: (updater: (prev: CustomTemplateSchema) => CustomTemplateSchema) => void;
  onCreateNew: (preset?: CustomTemplateSchema) => void;
  onDeleteActive: () => void;
  onImportSchema: (schema: CustomTemplateSchema) => void;
}

export const TemplateEditorPanel: React.FC<TemplateEditorPanelProps> = ({
  savedTemplates,
  activeSchema,
  onSelectSaved,
  onUpdateActive,
  onCreateNew,
  onDeleteActive,
  onImportSchema,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const contrast = getContrastRatio(activeSchema.theme.headerBg, activeSchema.theme.headerText);
  const contrastOk = contrast >= 4.5;

  const moveSection = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= activeSchema.sectionsOrder.length) return;
    onUpdateActive((prev) => {
      const next = [...prev.sectionsOrder];
      const [item] = next.splice(index, 1);
      next.splice(nextIdx, 0, item);
      return { ...prev, sectionsOrder: next };
    });
  };

  const toggleSectionVisibility = (key: CustomTemplateSectionKey) => {
    onUpdateActive((prev) => {
      const isHidden = prev.hiddenSections.includes(key);
      return {
        ...prev,
        hiddenSections: isHidden
          ? prev.hiddenSections.filter((k) => k !== key)
          : [...prev.hiddenSections, key],
      };
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(activeSchema, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = activeSchema.name.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'szablon';
    a.href = url;
    a.download = `${safeName}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validated = validateCustomTemplate(parsed);
      if (!validated) {
        alert('Nieprawidłowy plik JSON szablonu.');
        return;
      }
      onImportSchema({
        ...validated,
        id: `custom-${Date.now()}`,
      });
    } catch {
      alert('Nie udało się odczytać pliku JSON.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4 text-xs">
      {/* SAVED LIST + ACTIONS */}
      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold uppercase text-slate-300">Zapisane szablony (localStorage)</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onCreateNew()}
              className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Nowy
            </button>
            {savedTemplates.length > 1 && (
              <button
                type="button"
                onClick={onDeleteActive}
                title="Usuń aktywny własny szablon"
                className="p-1 rounded bg-red-950/70 hover:bg-red-900 border border-red-800 text-red-300 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <select
          value={activeSchema.id}
          onChange={(e) => onSelectSaved(e.target.value)}
          className="w-full px-2.5 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white font-semibold"
        >
          {savedTemplates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <div>
          <div className="text-[11px] text-slate-400 mb-1.5">Załaduj bazę z gotowego presetu:</div>
          <div className="grid grid-cols-2 gap-1.5">
            {CUSTOM_TEMPLATE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onUpdateActive((prev) => ({
                    ...preset,
                    id: prev.id,
                    name: prev.name,
                  }))
                }
                className="text-left px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200 truncate cursor-pointer"
              >
                {preset.name.replace('Mój ', '')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* NAME & TEXTS */}
      <div className="space-y-2">
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Nazwa szablonu:</label>
          <input
            type="text"
            value={activeSchema.name}
            onChange={(e) => onUpdateActive((prev) => ({ ...prev, name: e.target.value }))}
            className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Domyślny nagłówek:</label>
          <input
            type="text"
            value={activeSchema.defaults.title}
            onChange={(e) =>
              onUpdateActive((prev) => ({
                ...prev,
                defaults: { ...prev.defaults, title: e.target.value },
              }))
            }
            className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Domyślny podtytuł:</label>
          <input
            type="text"
            value={activeSchema.defaults.subtitle}
            onChange={(e) =>
              onUpdateActive((prev) => ({
                ...prev,
                defaults: { ...prev.defaults, subtitle: e.target.value },
              }))
            }
            className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white"
          />
        </div>
      </div>

      {/* LAYOUT & STRIPES */}
      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2.5">
        <div className="font-bold uppercase text-slate-300">Układ strony A4 i styl pasów</div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Układ mapy</label>
            <select
              value={activeSchema.layout.bodyMode}
              onChange={(e) =>
                onUpdateActive((prev) => ({
                  ...prev,
                  layout: {
                    ...prev.layout,
                    bodyMode: e.target.value as CustomTemplateSchema['layout']['bodyMode'],
                  },
                }))
              }
              className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded text-white"
            >
              <option value="map-full">Pełna mapa</option>
              <option value="split-left-map">Podział: Mapa lewo</option>
              <option value="split-right-map">Podział: Mapa prawo</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Lista schronów</label>
            <select
              value={activeSchema.layout.sheltersStyle}
              onChange={(e) =>
                onUpdateActive((prev) => ({
                  ...prev,
                  layout: {
                    ...prev.layout,
                    sheltersStyle: e.target.value as CustomTemplateSchema['layout']['sheltersStyle'],
                  },
                }))
              }
              className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded text-white"
            >
              <option value="cards-3">3 karty poziomo</option>
              <option value="rows-3">3 wiersze (tabela)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Pasy ostrzegawcze</label>
            <select
              value={activeSchema.theme.stripeVariant}
              onChange={(e) =>
                onUpdateActive((prev) => ({
                  ...prev,
                  theme: {
                    ...prev.theme,
                    stripeVariant: e.target.value as StripeVariant,
                  },
                }))
              }
              className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded text-white"
            >
              <option value="red-white">Czerwono-białe</option>
              <option value="amber-black">Żółto-czarne ISO</option>
              <option value="mono">Czarno-białe</option>
              <option value="none">Brak pasów</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Pozycja kodu QR</label>
            <select
              value={activeSchema.layout.qrPlacement}
              onChange={(e) =>
                onUpdateActive((prev) => ({
                  ...prev,
                  layout: {
                    ...prev.layout,
                    qrPlacement: e.target.value as CustomTemplateSchema['layout']['qrPlacement'],
                  },
                }))
              }
              className="w-full px-2 py-1.5 bg-slate-800 border border-slate-700 rounded text-white"
            >
              <option value="footer">W stopce</option>
              <option value="header">W nagłówku</option>
              <option value="hidden">Ukryty</option>
            </select>
          </div>
        </div>

        <label className="flex items-center justify-between pt-1 text-slate-300 cursor-pointer">
          <span>Mapa czarno-biała (druk laserowy B&W)</span>
          <input
            type="checkbox"
            checked={activeSchema.theme.mapGrayscale}
            onChange={(e) =>
              onUpdateActive((prev) => ({
                ...prev,
                theme: { ...prev.theme, mapGrayscale: e.target.checked },
              }))
            }
            className="rounded border-slate-600 bg-slate-800 text-red-600"
          />
        </label>
      </div>

      {/* HEX THEME COLORS + CONTRAST GUARDRAIL */}
      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold uppercase text-slate-300">Kolory (Hex)</span>
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded ${
              contrastOk
                ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-700/60'
                : 'bg-amber-950/80 text-amber-300 border border-amber-700'
            }`}
          >
            {contrastOk ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
            Kontrast: {contrast.toFixed(1)}:1 {contrastOk ? '(OK)' : '(Niski)'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[
            { key: 'headerBg', label: 'Tło nagłówka' },
            { key: 'headerText', label: 'Tekst nagłówka' },
            { key: 'accentColor', label: 'Kolor akcentu' },
            { key: 'surfaceBg', label: 'Tło sekcji' },
            { key: 'borderColor', label: 'Obramowania' },
          ].map((item) => {
            const val = activeSchema.theme[item.key as keyof CustomTemplateSchema['theme']] as string;
            return (
              <label key={item.key} className="flex items-center justify-between bg-slate-900 px-2 py-1.5 rounded border border-slate-800 cursor-pointer">
                <span className="text-[11px] text-slate-300">{item.label}</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-400">{val}</span>
                  <input
                    type="color"
                    value={val}
                    onChange={(e) =>
                      onUpdateActive((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, [item.key]: e.target.value },
                      }))
                    }
                    className="w-6 h-5 bg-transparent border-0 cursor-pointer p-0"
                  />
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* SECTION ORDERING */}
      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
        <div className="font-bold uppercase text-slate-300">Kolejność i widoczność sekcji</div>
        <div className="space-y-1.5">
          {activeSchema.sectionsOrder.map((key, idx) => {
            const meta = ALL_CUSTOM_SECTIONS.find((s) => s.key === key);
            const isHidden = activeSchema.hiddenSections.includes(key);
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-2 bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-lg"
              >
                <label className="flex items-center gap-2 min-w-0 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={!isHidden}
                    disabled={meta?.required}
                    onChange={() => toggleSectionVisibility(key)}
                    className="rounded border-slate-600 bg-slate-800 text-red-600 disabled:opacity-50"
                  />
                  <span className={`truncate text-[11px] ${isHidden ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                    {meta?.label || key}
                  </span>
                </label>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    aria-label="Przesuń wyżej"
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === activeSchema.sectionsOrder.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    aria-label="Przesuń niżej"
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* JSON EXPORT / IMPORT */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleExportJson}
          className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" /> Eksportuj JSON
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" /> Importuj JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportFile}
          className="hidden"
        />
      </div>
    </div>
  );
};
