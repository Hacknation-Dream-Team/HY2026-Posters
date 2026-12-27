# Analiza techniczna: Edytor Szablonów Plakatów Schronowych

## 1. Cel i pytanie badawcze
Czy możemy rozbudować aplikację o **interaktywny edytor własnych szablonów plakatów A4**, działający **w 100% po stronie przeglądarki** (bez backendu, kompatybilny z GitHub Pages), zachowujący poprawny druk A4 (`@media print`) oraz eksport do PDF?

**Krótka odpowiedź:** **TAK** — pod warunkiem zastosowania **deklaratywnego edytora blokowo-siatkowego (schema-driven template editor)** zamiast swobodnego płótna typu Canva/Konva.

---

## 2. Ocena wariantów architektonicznych

### Wariant A: Deklaratywny edytor bloków i tokenów (REKOMENDOWANY)
Użytkownik modyfikuje szablon poprzez ustrukturyzowaną konfigurację JSON:
- **Układ bazowy (`layout`)**: np. `vertical-full-map`, `split-map-left`, `compact-header-qr`, `table-first`.
- **Kolejność i widoczność bloków (`blocks`)**: lista sekcji (`header`, `pin-bar`, `map`, `shelters-cards`, `shelters-table`, `evacuation-steps`, `siren-guide`, `notes`, `emergency-footer`) z możliwością włączania/wyłączania i zmiany kolejności (góra/dół lub drag-and-drop na liście).
- **Tokeny wizualne (`theme`)**: kolory w formacie Hex (`headerBg`, `headerText`, `accent`, `borderColor`, `stripeStyle`: czerwono-białe / żółto-czarne / mono / brak), wariant mapy (`color` / `grayscale`), gęstość tekstu i rozmiary fontów.
- **Zapis i dzielenie się**: `localStorage` w przeglądarce + przyciski **Eksportuj szablon (.json)** / **Importuj szablon (.json)**.

**Zalety:**
1. **Zero ryzyka przepełnienia A4** — kontener mapy ma `flex: 1; min-height: 0`, więc automatycznie dopasowuje wysokość do pozostałych bloków i zawsze mieści się na 1 kartce A4.
2. **100% kompatybilność z MapLibre GL JS i eksportem PDF** — mapa pozostaje natywnym komponentem Reacta z WebGL `preserveDrawingBuffer: true`.
3. **Pełna przenośność bez serwera** — szablony to lekkie obiekty JSON (< 5 KB), które użytkownicy mogą przesyłać między sobą lub trzymać lokalnie.
4. **Bezpieczeństwo (brak XSS)** — renderowanie wyłącznie z typowanych komponentów Reacta, bez surowego HTML/CSS od użytkownika.

### Wariant B: Edytor siatkowy 12-kolumnowy (Drag & Drop Grid, np. `react-grid-layout`)
**Zalety:** Większa swoboda przestawiania paneli w pionie i poziomie.  
**Ryzyka:**
- Zmiana rozmiaru mapy w trakcie przeciągania wymaga ciągłego dławienia (debounce) `map.resize()`.
- Łatwo stworzyć układ przekraczający `1123px` wysokości (A4), co psuje druk na 1 stronie lub ucina listę 3 schronów.

### Wariant C: Swobodny edytor Canvas 2D (np. Konva.js / Fabric.js)
**Nie rekomendowany** dla tego projektu:
- Interaktywna mapa WebGL (MapLibre) nie działa natywnie wewnątrz 2D Canvas bez kłopotliwego zrzucania bitmapy po każdym przesunięciu.
- Długie polskie nazwy ulic w danych z `schrony.geojson` (np. `ul. Porucznika Leona Włodarczaka 40, Leszno`) wymagałyby ręcznego łamania linii i skalowania przy stałych polach pikselowych.
- Tracimy natywny wektorowy druk CSS (`@media print`) dla tekstów, kodów QR i ikon SVG.

---

## 3. Kluczowe wyzwania i wymagania implementacyjne

1. **Kompatybilność kolorów przy eksporcie PDF (`html2canvas`)**:
   - Tailwind CSS v4 używa przestrzeni barw `oklch()` / `oklab()`, których `html2canvas` 1.4.x nie potrafi sparsować.
   - **Rozwiązanie:** W obrębie `#poster-preview` wszystkie tokeny edytora muszą być ograniczone do `#RRGGBB` / `rgb()` / `rgba()` (tak jak zrobiono w obecnych 6 szablonach w `src/styles/poster.css` i `PosterTemplates.tsx`).
2. **Spójność danych o zagrożeniach (Guardrails dla druku kryzysowego)**:
   - Edytor powinien blokować usunięcie kluczowych danych ratunkowych (adres wywieszenia, co najmniej numery alarmowe lub 3 najbliższe schrony), aby nie powstał plakat bezwartościowy w sytuacji kryzysowej.
   - Kontrast tekstu (WCAG AA/AAA) warto walidować automatycznie przy wyborze koloru tła i czcionki (np. ostrzeżenie, gdy współczynnik kontrastu spadnie poniżej 4.5:1).
3. **Migracja obecnych 6 szablonów na wspólny schemat**:
   - Obecne 6 szablonów (`classic-hazard`, `high-contrast-mono`, `civil-defense-iso`, `housing-notice`, `action-split`, `compact-qr-field`) można zapisać jako predefiniowane obiekty `CustomPosterTemplateSchema` (read-only presety + przycisk *"Duplikuj i edytuj w edytorze"*).

---

## 4. Proponowany schemat JSON dla edytora (Gotowy do wdrożenia)

```ts
export interface CustomTemplateSchema {
  id: string;
  name: string;
  version: 1;
  theme: {
    stripeVariant: 'red-white' | 'amber-black' | 'mono' | 'none';
    headerBg: string;      // Hex, np. "#1e3a8a"
    headerText: string;    // Hex, np. "#ffffff"
    accentColor: string;   // Hex, np. "#dc2626"
    surfaceBg: string;     // Hex, np. "#f8fafc"
    borderColor: string;   // Hex, np. "#111827"
    mapGrayscale: boolean; // true dla druku laserowego B&W
  };
  layout: {
    bodyMode: 'map-full' | 'split-left-map' | 'split-right-map';
    sheltersStyle: 'cards-3' | 'rows-3' | 'table';
    qrPlacement: 'header' | 'footer' | 'sidebar' | 'hidden';
  };
  sectionsOrder: Array<
    'pin-address' | 'siren-guide' | 'shelters' | 'evacuation-steps' | 'notes-footer'
  >;
  defaults: {
    title: string;
    subtitle: string;
  };
}
```

---

## 5. Szacowany nakład prac (jeśli zdecydujemy się na wdrożenie)
- **Etap 1 (ok. 1–2 h):** Przepisanie rendererów na wspólny `SchemaTemplateRenderer` + presety z 6 obecnych szablonów.
- **Etap 2 (ok. 2–3 h):** Panel edytora (wybór kolorów Hex z walidacją kontrastu, przełącznik układu `map-full` vs `split`, zmiana kolejności sekcji góra/dół, wybór stylu pasów i kart).
- **Etap 3 (ok. 1 h):** Zapis w `localStorage`, duplikowanie szablonu, eksport/import pliku `.json`, testy wydruku A4 i eksportu PDF.

**Podsumowanie:** Architektura aplikacji po przepisaniu na React + Vite (`Project-F`) jest już bezpośrednio przygotowana pod Etap 1–3, ponieważ cała warstwa mapy (`ShelterMap`), kodów QR (`PosterQrCode`), bazy schronów (`shelterService`) i eksportu PDF (`pdfService`) jest odizolowana od układu konkretnego szablonu.
