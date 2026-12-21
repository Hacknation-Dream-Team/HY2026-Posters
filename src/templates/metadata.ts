import type { PosterTemplateId, TemplateMetadata } from '../types/poster';

export const CLASSIC_HAZARD_META: TemplateMetadata = {
  id: 'classic-hazard',
  name: 'Klasyczny Alarmowy (Domyślny)',
  badge: 'Domyślny',
  shortDesc: 'Pasy ostrzegawcze biało-czerwone, duża mapa centralna i 3 najbliższe schrony.',
  printPrinciple: 'Wysoki kontrast ostrzegawczy, wyraźna hierarchia nagłówka i czytelna stopka z punktami.',
  accentHex: '#dc2626',
  defaultTitle: 'Gdzie się ukryć?',
  defaultSubtitle: 'Mapa okolicznych schronów na wypadek zagrożenia atakiem z powietrza',
};

export const HIGH_CONTRAST_MONO_META: TemplateMetadata = {
  id: 'high-contrast-mono',
  name: 'Oszczędny Druk B&W (Laserowy)',
  badge: 'Kandydat #1 • Eko-Toner',
  shortDesc: 'Zero dużych apli kolorystycznych — czarno-biały układ odporny na tani druk i ksero.',
  printPrinciple: 'Bezpieczny w skali szarości (grayscale), minimalne zużycie tonera, brak rozmycia tekstu na kserokopiarce.',
  accentHex: '#111827',
  defaultTitle: 'PUNKT SCHRONIENIA — INSTRUKCJA A4',
  defaultSubtitle: 'Zestawienie najbliższych miejsc ukrycia oraz zasad postępowania w stanie alarmu',
};

export const CIVIL_DEFENSE_ISO_META: TemplateMetadata = {
  id: 'civil-defense-iso',
  name: 'Ochrona Ludności (ISO Żółto-Czarny)',
  badge: 'Kandydat #2 • ISO Ostrzegawczy',
  shortDesc: 'Żółto-czarne pasy bezpieczeństwa, legenda sygnałów syren i dystans z czasem marszu.',
  printPrinciple: 'Kolorystyka ostrzegawcza PN-EN/ISO widoczna w słabo oświetlonych klatkach schodowych.',
  accentHex: '#d97706',
  defaultTitle: 'OCHRONA LUDNOŚCI — MIEJSCA UKRYCIA',
  defaultSubtitle: 'Natychmiastowa mapa dojścia do budowli ochronnych i zasady reakcji na alarm',
};

export const HOUSING_NOTICE_META: TemplateMetadata = {
  id: 'housing-notice',
  name: 'Tablica Wspólnoty / Zarządcy',
  badge: 'Kandydat #3 • Klatka Schodowa',
  shortDesc: 'Urzędowa karta informacyjna dla wspólnot, spółdzielni i budynków użyteczności publicznej.',
  printPrinciple: 'Czytelna tabela obiektów z godzinami dostępności, uwagami zarządcy i miejscem zbiórki.',
  accentHex: '#1e3a8a',
  defaultTitle: 'INFORMACJA DLA MIESZKAŃCÓW BUDYNKU',
  defaultSubtitle: 'Wykaz wyznaczonych miejsc ochronnych oraz numerów alarmowych',
};

export const ACTION_SPLIT_META: TemplateMetadata = {
  id: 'action-split',
  name: 'Infografika Krok-po-Kroku (Dwukolumnowa)',
  badge: 'Kandydat #4 • Procedura 1-2-3',
  shortDesc: 'Mapa po lewej i pionowy panel „Co zrobić w 60 sekund” po prawej stronie plakatu.',
  printPrinciple: 'Zasada szybkiego skanowania wzrokiem: lokalizacja + instrukcja odłączenia mediów na jednym ekranie.',
  accentHex: '#b91c1c',
  defaultTitle: 'PLAN EWAKUACJI I SCHRONIENIA',
  defaultSubtitle: 'Sprawdź trasę dojścia oraz wykonaj 4 kroki bezpieczeństwa przed wyjściem',
};

export const COMPACT_QR_FIELD_META: TemplateMetadata = {
  id: 'compact-qr-field',
  name: 'Szybka Nawigacja + Duży Kod QR',
  badge: 'Kandydat #5 • Mobilny QR',
  shortDesc: 'Wyraźny kod QR do nawigacji w telefonie, czas marszu pieszo i skrócone kompendium kryzysowe.',
  printPrinciple: 'Łączy druk stacjonarny z natychmiastowym przeniesieniem trasy GPS na smartfon mieszkańca.',
  accentHex: '#0f766e',
  defaultTitle: 'NAJBLIŻSZE MIEJSCA OCHRONY LUDNOŚCI',
  defaultSubtitle: 'Zeskanuj kod QR na telefonie lub kieruj się według punktów na mapie poniżej',
};

export const CUSTOM_EDITOR_META: TemplateMetadata = {
  id: 'custom-editor',
  name: 'Własny szablon (Edytor)',
  badge: 'Edytor',
  shortDesc: 'Szablon stworzony w edytorze wizualnym.',
  printPrinciple: 'Kontrola kontrastu WCAG i stały format A4.',
  accentHex: '#7c3aed',
  defaultTitle: 'GDZIE SIĘ UKRYĆ?',
  defaultSubtitle: 'Mapa najbliższych schronów i zasady postępowania',
};

export const TEMPLATE_META_MAP: Record<PosterTemplateId, TemplateMetadata> = {
  'classic-hazard': CLASSIC_HAZARD_META,
  'high-contrast-mono': HIGH_CONTRAST_MONO_META,
  'civil-defense-iso': CIVIL_DEFENSE_ISO_META,
  'housing-notice': HOUSING_NOTICE_META,
  'action-split': ACTION_SPLIT_META,
  'compact-qr-field': COMPACT_QR_FIELD_META,
  'custom-editor': CUSTOM_EDITOR_META,
};
