import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const targetDir = path.join(rootDir, 'public', 'data');
const targetPath = path.join(targetDir, 'shelters.json');
const fallbackGeoJsonPath = path.join(rootDir, 'schrony.geojson');

const DANE_GOV_DATASET_URL = 'https://api.dane.gov.pl/1.4/datasets/28058/resources';

/**
 * Parses an RFC-4180 CSV line while preserving quoted commas and escaped quotes.
 */
function parseCsvRow(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}

function intern(list, map, value) {
  const normalized = (value || '').trim();
  if (map.has(normalized)) return map.get(normalized);
  const idx = list.length;
  list.push(normalized);
  map.set(normalized, idx);
  return idx;
}

function buildCompactPayload(records, meta) {
  const nazwaList = [];
  const nazwaMap = new Map();
  const rodzajList = [];
  const rodzajMap = new Map();
  const dostList = [];
  const dostMap = new Map();
  const gminaList = [];
  const gminaMap = new Map();
  const powiatList = [];
  const powiatMap = new Map();
  const wojList = [];
  const wojMap = new Map();

  const items = [];
  for (const r of records) {
    if (!Number.isFinite(r.lng) || !Number.isFinite(r.lat)) continue;
    // Sanity bounds around Poland (reject 0,0 or swapped corrupted coords)
    if (r.lat < 48 || r.lat > 55.5 || r.lng < 13.5 || r.lng > 25) continue;

    items.push([
      Math.round(r.lng * 1e6) / 1e6,
      Math.round(r.lat * 1e6) / 1e6,
      r.adres || '',
      intern(dostList, dostMap, r.dostepnosc),
      intern(gminaList, gminaMap, r.gmina),
      intern(powiatList, powiatMap, r.powiat),
      intern(wojList, wojMap, r.wojewodztwo),
      r.id || '',
      intern(nazwaList, nazwaMap, r.nazwa || 'Miejsce ochronne'),
      intern(rodzajList, rodzajMap, r.rodzaj || 'Obiekt ochrony ludności'),
    ]);
  }

  return {
    v: 2,
    meta: {
      source: meta.source,
      sourceModified: meta.sourceModified || null,
      syncedAt: new Date().toISOString(),
      count: items.length,
    },
    nazwa: nazwaList,
    rodzaj: rodzajList,
    dost: dostList,
    gmina: gminaList,
    powiat: powiatList,
    woj: wojList,
    items,
  };
}

async function fetchFromGovernmentApi() {
  const metaRes = await fetch(DANE_GOV_DATASET_URL, {
    headers: { Accept: 'application/json' },
  });
  if (!metaRes.ok) {
    throw new Error(`dane.gov.pl API HTTP ${metaRes.status}`);
  }
  const metaJson = await metaRes.json();
  const resources = Array.isArray(metaJson.data) ? metaJson.data : [];
  const csvResMeta =
    resources.find((r) => r?.attributes?.format === 'csv') || resources[0];

  if (!csvResMeta?.attributes) {
    throw new Error('Brak zasobu CSV w odpowiedzi dane.gov.pl');
  }

  const candidateUrls = [
    csvResMeta.attributes.file_url,
    csvResMeta.attributes.download_url,
  ].filter(Boolean);

  let csvText = '';
  let usedUrl = '';
  for (const url of candidateUrls) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        csvText = await res.text();
        usedUrl = url;
        break;
      }
    } catch (err) {
      console.warn(`Nie udało się pobrać z ${url}:`, err.message);
    }
  }

  if (!csvText) {
    throw new Error('Nie udało się pobrać pliku CSV ze źródeł rządowych');
  }

  const cleanText = csvText.replace(/^\uFEFF/, '');
  const lines = cleanText.split(/\r?\n/);
  if (lines.length < 2) {
    throw new Error('Pobrany plik CSV jest pusty');
  }

  const headers = parseCsvRow(lines[0]).map((h) => h.trim());
  const colIdx = (name) => headers.indexOf(name);

  const idxId = colIdx('Identyfikator publiczny');
  const idxNazwa = colIdx('Nazwa');
  const idxRodzaj = colIdx('Rodzaj obiektu');
  const idxGmina = colIdx('Gmina');
  const idxPowiat = colIdx('Powiat');
  const idxWoj = colIdx('Wojewodztwo');
  const idxLat = colIdx('Szerokosc geograficzna');
  const idxLng = colIdx('Dlugosc geograficzna');
  const idxAdres = colIdx('Adres');
  const idxDost = colIdx('Dostepnosc');

  if (idxLat === -1 || idxLng === -1) {
    throw new Error(`Nieoczekiwane kolumny CSV: ${headers.join(', ')}`);
  }

  const records = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || !line.trim()) continue;
    const cols = parseCsvRow(line);
    const lat = Number.parseFloat(cols[idxLat]);
    const lng = Number.parseFloat(cols[idxLng]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    records.push({
      id: idxId >= 0 ? cols[idxId] : '',
      nazwa: idxNazwa >= 0 ? cols[idxNazwa] : 'Miejsce ochronne',
      rodzaj: idxRodzaj >= 0 ? cols[idxRodzaj] : 'Obiekt ochrony ludności',
      gmina: idxGmina >= 0 ? cols[idxGmina] : '',
      powiat: idxPowiat >= 0 ? cols[idxPowiat] : '',
      wojewodztwo: idxWoj >= 0 ? cols[idxWoj] : '',
      lat,
      lng,
      adres: idxAdres >= 0 ? cols[idxAdres] : '',
      dostepnosc: idxDost >= 0 ? cols[idxDost] : 'Brak danych',
    });
  }

  if (records.length < 1000) {
    throw new Error(`Podejrzanie mało rekordów w CSV (${records.length}), przerwano nadpisanie`);
  }

  return buildCompactPayload(records, {
    source: usedUrl || 'dane.gov.pl (dataset 28058)',
    sourceModified: csvResMeta.attributes.modified || null,
  });
}

function buildFromLocalGeoJson() {
  if (!fs.existsSync(fallbackGeoJsonPath)) {
    throw new Error(`Brak lokalnego fallbacku ${fallbackGeoJsonPath}`);
  }
  const raw = JSON.parse(fs.readFileSync(fallbackGeoJsonPath, 'utf8'));
  const features = Array.isArray(raw.features) ? raw.features : [];
  const records = features.map((f) => {
    const p = f.properties || {};
    const c = f.geometry?.coordinates || [];
    return {
      lng: Number(c[0]),
      lat: Number(c[1]),
      id: p.id || '',
      nazwa: p.nazwa || 'Miejsce ochronne',
      rodzaj: p.rodzaj || 'Obiekt ochrony ludności',
      adres: p.adres || '',
      gmina: p.gmina || '',
      powiat: p.powiat || '',
      wojewodztwo: p.wojewodztwo || '',
      dostepnosc: p.dostepnosc || '',
    };
  });

  return buildCompactPayload(records, {
    source: 'schrony.geojson (local fallback)',
    sourceModified: null,
  });
}

async function main() {
  const localOnly = process.argv.includes('--local-only');
  let payload;

  if (localOnly) {
    payload = buildFromLocalGeoJson();
  } else {
    try {
      payload = await fetchFromGovernmentApi();
      console.log(`Pobrano aktualne dane rządowe: ${payload.items.length} obiektów (zmodyfikowano: ${payload.meta.sourceModified})`);
    } catch (err) {
      console.warn(`Błąd pobierania z serwera rządowego (${err.message}).`);
      if (fs.existsSync(targetPath)) {
        console.log('Zachowano istniejący public/data/shelters.json.');
        return;
      }
      payload = buildFromLocalGeoJson();
    }
  }

  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(targetPath, JSON.stringify(payload));
  const sizeMb = (fs.statSync(targetPath).size / 1048576).toFixed(2);
  console.log(`Zapisano ${targetPath} (${payload.items.length} obiektów, ${sizeMb} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
