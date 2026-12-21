import type { PosterConfig, PosterTemplateId, TemplateMetadata } from '../types/poster';

export const POSTER_TEMPLATES: TemplateMetadata[] = [
  {
    id: 'classic-hazard',
    name: 'Klasyczny Alarmowy (Domyślny)',
    badge: 'Domyślny',
    shortDesc: 'Pasy ostrzegawcze biało-czerwone, duża mapa centralna i 3 najbliższe schrony.',
    printPrinciple: 'Wysoki kontrast ostrzegawczy, wyraźna hierarchia nagłówka i czytelna stopka z punktami.',
    accentHex: '#dc2626',
    defaultTitle: 'Gdzie się ukryć?',
    defaultSubtitle: 'Mapa okolicznych schronów na wypadek zagrożenia atakiem z powietrza',
  },
  {
    id: 'high-contrast-mono',
    name: 'Oszczędny Druk B&W (Laserowy)',
    badge: 'Kandydat #1 • Eko-Toner',
    shortDesc: 'Zero dużych apli kolorystycznych — czarno-biały układ odporny na tani druk i ksero.',
    printPrinciple: 'Bezpieczny w skali szarości (grayscale), minimalne zużycie tonera, brak rozmycia tekstu na kserokopiarce.',
    accentHex: '#111827',
    defaultTitle: 'PUNKT SCHRONIENIA — INSTRUKCJA A4',
    defaultSubtitle: 'Zestawienie najbliższych miejsc ukrycia oraz zasad postępowania w stanie alarmu',
  },
  {
    id: 'civil-defense-iso',
    name: 'Ochrona Ludności (ISO Żółto-Czarny)',
    badge: 'Kandydat #2 • ISO Ostrzegawczy',
    shortDesc: 'Żółto-czarne pasy bezpieczeństwa, legenda sygnałów syren i dystans z czasem marszu.',
    printPrinciple: 'Kolorystyka ostrzegawcza PN-EN/ISO widoczna w słabo oświetlonych klatkach schodowych.',
    accentHex: '#d97706',
    defaultTitle: 'OCHRONA LUDNOŚCI — MIEJSCA UKRYCIA',
    defaultSubtitle: 'Natychmiastowa mapa dojścia do budowli ochronnych i zasady reakcji na alarm',
  },
  {
    id: 'housing-notice',
    name: 'Tablica Wspólnoty / Zarządcy',
    badge: 'Kandydat #3 • Klatka Schodowa',
    shortDesc: 'Urzędowa karta informacyjna dla wspólnot, spółdzielni i budynków użyteczności publicznej.',
    printPrinciple: 'Czytelna tabela obiektów z godzinami dostępności, uwagami zarządcy i miejscem zbiórki.',
    accentHex: '#1e3a8a',
    defaultTitle: 'INFORMACJA DLA MIESZKAŃCÓW BUDYNKU',
    defaultSubtitle: 'Wykaz wyznaczonych miejsc ochronnych oraz numerów alarmowych',
  },
  {
    id: 'action-split',
    name: 'Infografika Krok-po-Kroku (Dwukolumnowa)',
    badge: 'Kandydat #4 • Procedura 1-2-3',
    shortDesc: 'Mapa po lewej i pionowy panel „Co zrobić w 60 sekund” po prawej stronie plakatu.',
    printPrinciple: 'Zasada szybkiego skanowania wzrokiem: lokalizacja + instrukcja odłączenia mediów na jednym ekranie.',
    accentHex: '#b91c1c',
    defaultTitle: 'PLAN EWAKUACJI I SCHRONIENIA',
    defaultSubtitle: 'Sprawdź trasę dojścia oraz wykonaj 4 kroki bezpieczeństwa przed wyjściem',
  },
  {
    id: 'compact-qr-field',
    name: 'Szybka Nawigacja + Duży Kod QR',
    badge: 'Kandydat #5 • Mobilny QR',
    shortDesc: 'Wyraźny kod QR do nawigacji w telefonie, czas marszu pieszo i skrócone kompendium kryzysowe.',
    printPrinciple: 'Łączy druk stacjonarny z natychmiastowym przeniesieniem trasy GPS na smartfon mieszkańca.',
    accentHex: '#0f766e',
    defaultTitle: 'NAJBLIŻSZE MIEJSCA OCHRONY LUDNOŚCI',
    defaultSubtitle: 'Zeskanuj kod QR na telefonie lub kieruj się według punktów na mapie poniżej',
  },
];

export const DEFAULT_POSTER_CONFIG: PosterConfig = {
  templateId: 'classic-hazard',
  title: '',
  subtitle: '',
  buildingLabel: '',
  localNote: '',
  assemblyPoint: '',
  showQrCode: true,
  showAvailability: true,
  showWalkTime: true,
  showSirenGuide: true,
  showInstructions: true,
  emergencyContacts: [
    { label: 'Alarmowy', number: '112' },
    { label: 'Straż Pożarna', number: '998' },
    { label: 'Pogotowie', number: '999' },
  ],
};

export function getTemplateMeta(id: PosterTemplateId): TemplateMetadata {
  if (id === 'custom-editor') {
    return {
      id: 'custom-editor',
      name: 'Własny szablon (Edytor)',
      badge: 'Edytor',
      shortDesc: 'Szablon stworzony w edytorze wizualnym.',
      printPrinciple: 'Kontrola kontrastu WCAG i stały format A4.',
      accentHex: '#7c3aed',
      defaultTitle: 'GDZIE SIĘ UKRYĆ?',
      defaultSubtitle: 'Mapa najbliższych schronów i zasady postępowania',
    };
  }
  return POSTER_TEMPLATES.find((t) => t.id === id) || POSTER_TEMPLATES[0];
}
