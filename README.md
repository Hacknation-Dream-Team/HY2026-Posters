<div align="center">

# 🛡️ Generator Plakatów Schronowych (A4)

**Wygeneruj i wydrukuj czytelny plakat A4 z najbliższymi schronami i miejscami ukrycia dla dowolnego adresu w Polsce.**

<!-- ### 🌐 [👉 Otwórz aplikację online (GitHub Pages)](https://TWOJ-LOGIN.github.io/HY2026-Posters/) -->


![Podgląd aplikacji — Generator Map Schronów](docs/screenshot.png)

</div>

---

## Po co jest ta aplikacja?

W sytuacji zagrożenia liczy się szybka i jasna informacja. **Generator Map Schronów** pozwala mieszkańcom, wspólnotom mieszkaniowym, zarządcom nieruchomości oraz instytucjom w kilkanaście sekund przygotować gotowy do druku **plakat informacyjny A4** (np. na klatkę schodową lub tablicę ogłoszeń).

**Co robi aplikacja:**
- 📍 **Wskazuje 3 najbliższe obiekty ochronne** (z bazy ~90 000 punktów z `dane.gov.pl`) wraz z odległością, czasem dojścia i dostępnością.
- 🗺️ **Pozwala wybrać lokalizację** przez wyszukiwarkę adresu, GPS lub kliknięcie bezpośrednio na mapie.
- 🎨 **Oferuje 5 gotowych szablonów A4** (alarmowy, czarno-biały do taniego druku, ISO, dla wspólnot, z dużym kodem QR) oraz **edytor własnych układów**.
- 🖨️ **Druk i eksport do PDF** działają w 100% po stronie przeglądarki (bez backendu, również jako PWA).

---

## Uruchomienie lokalne

Wymagany **Node.js 20+**.

```bash
# 1. Sklonuj repozytorium i wejdź do folderu projektu
git clone https://github.com/TWOJ-LOGIN/HY2026-Posters.git
cd HY2026-Posters

# 2. Zainstaluj zależności
npm install

# 3. Uruchom aplikację lokalnie
npm run dev
```

*(Opcjonalnie: `npm run build:data` odświeża lokalną bazę schronów `public/data/shelters.json` z API `dane.gov.pl`.)*

---

## Wersja statyczna

Aplikacja działa w 100% po stronie przeglądarki (bez backendu) i może być hostowana na dowolnym serwerze plików statycznych:

```bash
# Zbuduj statyczną paczkę produkcyjną do katalogu dist/
npm run build
```
