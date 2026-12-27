import type { CustomTemplateSchema, CustomTemplateSectionKey } from '../types/poster';

export const ALL_CUSTOM_SECTIONS: { key: CustomTemplateSectionKey; label: string; required?: boolean }[] = [
  { key: 'pin-address', label: 'Adres wywieszenia (Tu jesteś)', required: true },
  { key: 'shelters', label: 'Lista 3 najbliższych schronów', required: true },
  { key: 'evacuation-steps', label: '4 kroki postępowania przed wyjściem' },
  { key: 'siren-guide', label: 'Legenda sygnałów syren (3 min)' },
  { key: 'notes-footer', label: 'Uwagi lokalne i numery alarmowe' },
];

export const CUSTOM_TEMPLATE_PRESETS: CustomTemplateSchema[] = [
  {
    id: 'preset-classic',
    name: 'Mój Klasyczny Alarmowy',
    version: 1,
    theme: {
      stripeVariant: 'red-white',
      headerBg: '#ffffff',
      headerText: '#111827',
      accentColor: '#dc2626',
      surfaceBg: '#f9fafb',
      borderColor: '#111827',
      mapGrayscale: false,
    },
    layout: {
      bodyMode: 'map-full',
      sheltersStyle: 'cards-3',
      qrPlacement: 'footer',
    },
    sectionsOrder: ['pin-address', 'shelters', 'evacuation-steps', 'siren-guide', 'notes-footer'],
    hiddenSections: ['siren-guide'],
    defaults: {
      title: 'GDZIE SIĘ UKRYĆ?',
      subtitle: 'Mapa okolicznych schronów na wypadek zagrożenia',
    },
  },
  {
    id: 'preset-iso',
    name: 'Mój ISO Żółto-Czarny',
    version: 1,
    theme: {
      stripeVariant: 'amber-black',
      headerBg: '#0f172a',
      headerText: '#fbbf24',
      accentColor: '#f59e0b',
      surfaceBg: '#fffbeb',
      borderColor: '#0f172a',
      mapGrayscale: false,
    },
    layout: {
      bodyMode: 'map-full',
      sheltersStyle: 'cards-3',
      qrPlacement: 'footer',
    },
    sectionsOrder: ['pin-address', 'siren-guide', 'shelters', 'evacuation-steps', 'notes-footer'],
    hiddenSections: [],
    defaults: {
      title: 'OCHRONA LUDNOŚCI — MIEJSCA UKRYCIA',
      subtitle: 'Mapa dojścia do najbliższych obiektów ochronnych',
    },
  },
  {
    id: 'preset-split',
    name: 'Mój Dwukolumnowy Split',
    version: 1,
    theme: {
      stripeVariant: 'none',
      headerBg: '#b91c1c',
      headerText: '#ffffff',
      accentColor: '#b91c1c',
      surfaceBg: '#fef2f2',
      borderColor: '#111827',
      mapGrayscale: false,
    },
    layout: {
      bodyMode: 'split-left-map',
      sheltersStyle: 'cards-3',
      qrPlacement: 'footer',
    },
    sectionsOrder: ['evacuation-steps', 'siren-guide', 'pin-address', 'shelters', 'notes-footer'],
    hiddenSections: [],
    defaults: {
      title: 'PLAN EWAKUACJI I SCHRONIENIA',
      subtitle: 'Sprawdź trasę oraz zasady bezpieczeństwa przed wyjściem',
    },
  },
  {
    id: 'preset-mono',
    name: 'Mój Oszczędny B&W',
    version: 1,
    theme: {
      stripeVariant: 'mono',
      headerBg: '#ffffff',
      headerText: '#000000',
      accentColor: '#111827',
      surfaceBg: '#ffffff',
      borderColor: '#111827',
      mapGrayscale: true,
    },
    layout: {
      bodyMode: 'map-full',
      sheltersStyle: 'rows-3',
      qrPlacement: 'footer',
    },
    sectionsOrder: ['pin-address', 'shelters', 'evacuation-steps', 'notes-footer', 'siren-guide'],
    hiddenSections: ['siren-guide'],
    defaults: {
      title: 'PUNKT SCHRONIENIA — INSTRUKCJA A4',
      subtitle: 'Wersja wysokiego kontrastu do druku czarno-białego',
    },
  },
];

const STORAGE_KEY = 'hy2026_custom_templates_v1';

export function loadSavedCustomTemplates(): CustomTemplateSchema[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [CUSTOM_TEMPLATE_PRESETS[0]];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [CUSTOM_TEMPLATE_PRESETS[0]];
    const valid = parsed.filter((item) => validateCustomTemplate(item) !== null);
    return valid.length > 0 ? valid : [CUSTOM_TEMPLATE_PRESETS[0]];
  } catch {
    return [CUSTOM_TEMPLATE_PRESETS[0]];
  }
}

export function saveCustomTemplates(list: CustomTemplateSchema[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Nie udało się zapisać szablonów w localStorage:', err);
  }
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function safeHex(val: unknown, fallback: string): string {
  return typeof val === 'string' && HEX_COLOR_RE.test(val) ? val : fallback;
}

export function validateCustomTemplate(input: unknown): CustomTemplateSchema | null {
  if (!input || typeof input !== 'object') return null;
  const obj = input as Record<string, unknown>;
  const theme = (obj.theme && typeof obj.theme === 'object' ? obj.theme : {}) as Record<string, unknown>;
  const layout = (obj.layout && typeof obj.layout === 'object' ? obj.layout : {}) as Record<string, unknown>;
  const defaults = (obj.defaults && typeof obj.defaults === 'object' ? obj.defaults : {}) as Record<
    string,
    unknown
  >;

  const validSections = new Set<CustomTemplateSectionKey>([
    'pin-address',
    'shelters',
    'evacuation-steps',
    'siren-guide',
    'notes-footer',
  ]);

  const rawOrder = Array.isArray(obj.sectionsOrder) ? obj.sectionsOrder : [];
  const filteredOrder: CustomTemplateSectionKey[] = [];
  for (const s of rawOrder) {
    if (typeof s === 'string' && validSections.has(s as CustomTemplateSectionKey)) {
      const k = s as CustomTemplateSectionKey;
      if (!filteredOrder.includes(k)) filteredOrder.push(k);
    }
  }
  for (const k of validSections) {
    if (!filteredOrder.includes(k)) filteredOrder.push(k);
  }

  const rawHidden = Array.isArray(obj.hiddenSections) ? obj.hiddenSections : [];
  const hiddenSections = rawHidden.filter(
    (s): s is CustomTemplateSectionKey =>
      typeof s === 'string' && validSections.has(s as CustomTemplateSectionKey) && s !== 'pin-address' && s !== 'shelters'
  );

  const stripe = theme.stripeVariant;
  const stripeVariant =
    stripe === 'red-white' || stripe === 'amber-black' || stripe === 'mono' || stripe === 'none'
      ? stripe
      : 'red-white';

  const bodyMode =
    layout.bodyMode === 'map-full' || layout.bodyMode === 'split-left-map' || layout.bodyMode === 'split-right-map'
      ? layout.bodyMode
      : 'map-full';

  const sheltersStyle = layout.sheltersStyle === 'rows-3' ? 'rows-3' : 'cards-3';
  const qrPlacement =
    layout.qrPlacement === 'header' || layout.qrPlacement === 'footer' || layout.qrPlacement === 'hidden'
      ? layout.qrPlacement
      : 'footer';

  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id : `custom-${Date.now()}`,
    name: typeof obj.name === 'string' && obj.name.trim() ? obj.name.slice(0, 60) : 'Własny szablon',
    version: 1,
    theme: {
      stripeVariant,
      headerBg: safeHex(theme.headerBg, '#1e3a8a'),
      headerText: safeHex(theme.headerText, '#ffffff'),
      accentColor: safeHex(theme.accentColor, '#dc2626'),
      surfaceBg: safeHex(theme.surfaceBg, '#f8fafc'),
      borderColor: safeHex(theme.borderColor, '#111827'),
      mapGrayscale: Boolean(theme.mapGrayscale),
    },
    layout: {
      bodyMode,
      sheltersStyle,
      qrPlacement,
    },
    sectionsOrder: filteredOrder,
    hiddenSections,
    defaults: {
      title: typeof defaults.title === 'string' && defaults.title.trim() ? defaults.title.slice(0, 90) : 'GDZIE SIĘ UKRYĆ?',
      subtitle:
        typeof defaults.subtitle === 'string' && defaults.subtitle.trim()
          ? defaults.subtitle.slice(0, 140)
          : 'Mapa najbliższych schronów i zasady postępowania',
    },
  };
}

function channelLuminance(hexByte: number): number {
  const c = hexByte / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  if (!HEX_COLOR_RE.test(hexA) || !HEX_COLOR_RE.test(hexB)) return 21;
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
