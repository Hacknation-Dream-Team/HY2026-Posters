# Generator Plakatów Schronowych — Ochrona Ludności (A4)

Aplikacja webowa działająca **w 100% po stronie przeglądarki (pure frontend / static hosting)**, bez wymaganego backendu — gotowa do wdrożenia na **GitHub Pages**, Netlify, Cloudflare Pages lub dowolny serwer plików statycznych.

## Funkcje
- **Lokalna baza 86 520 obiektów ochronnych w Polsce** (`public/data/shelters.json` wygenerowany ze źródłowego `schrony.geojson` — zmniejszony z ~30 MB do ~7.1 MB surowego JSON / ~2.4 MB po gzip).
- **Wyszukiwanie adresu i geolokalizacja**:
  - wyszukiwanie przez OpenStreetMap Nominatim (z obsługą bezpośredniego wpisu współrzędnych `lat, lng`),
  - pobieranie lokalizacji z GPS urządzenia,
  - precyzyjne postawienie/przesunięcie pinezki kliknięciem na mapie MapLibre GL JS (z uwzględnieniem skalowania podglądu A4),
  - automatyczne wyznaczanie **3 najbliższych schronów** wraz z odległością, szacowanym czasem marszu i dostępnością obiektu.
- **6 wbudowanych szablonów plakatów A4** zgodnych z zasadami druku i komunikacji o zagrożeniach:
  1. **Klasyczny Alarmowy (Domyślny)** — pasy biało-czerwone, duża mapa, 3 karty schronów.
  2. **Oszczędny Druk B&W (Laserowy)** — układ czarno-biały o wysokim kontraście, mapa w skali szarości, minimalne zużycie tonera.
  3. **Ochrona Ludności (ISO Żółto-Czarny)** — kolorystyka ostrzegawcza PN/ISO oraz legenda sygnałów syren alarmowych.
  4. **Tablica Wspólnoty / Zarządcy** — układ ogłoszenia klatkowego z tabelą dostępności, punktem zbiórki i uwagami zarządcy.
  5. **Infografika Krok-po-Kroku (Dwukolumnowa)** — mapa po lewej, procedura „Co zrobić w 60 sekund” po prawej.
  6. **Szybka Nawigacja + Duży Kod QR** — wyróżniony kod QR do otwarcia trasy na telefonie oraz czas marszu pieszo.
- **Edytor własnych szablonów** (zakładka **Edytor**):
  - tworzenie i zapisywanie własnych szablonów w `localStorage` przeglądarki,
  - zmiana układu (pełna mapa / podział dwukolumnowy), kolejności sekcji, stylu pasów i kolorów Hex z kontrolą kontrastu WCAG,
  - eksport i import szablonu jako plik `.json`.
- **Druk A4 (`Ctrl+P` / `@media print`) oraz eksport PDF** bezpośrednio w przeglądarce (`html2canvas` + `jsPDF`).

## Uruchomienie lokalne i budowanie

```bash
npm install
npm run dev
```

Budowanie statycznej paczki produkcyjnej (`dist/`):

```bash
npm run build
```

Opcjonalne odświeżenie zoptymalizowanej bazy `public/data/shelters.json` ze źródłowego `schrony.geojson`:

```bash
npm run build:data
```

## Publikacja na GitHub Pages
Repozytorium zawiera konfigurację `base: './'` w `vite.config.ts` oraz workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), dzięki czemu po włączeniu GitHub Pages (*Source: GitHub Actions*) aplikacja buduje się i działa bez żadnego serwera backendowego.

## Analiza edytora szablonów
Zobacz szczegółową analizę techniczną i rekomendowany schemat wdrożenia: [`TEMPLATE_EDITOR_ANALYSIS.md`](TEMPLATE_EDITOR_ANALYSIS.md).
