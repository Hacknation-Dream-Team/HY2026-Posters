import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const sourcePath = path.join(rootDir, 'schrony.geojson');
const targetDir = path.join(rootDir, 'public', 'data');
const targetPath = path.join(targetDir, 'shelters.json');

if (!fs.existsSync(sourcePath)) {
  console.error(`Missing source GeoJSON at ${sourcePath}`);
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
const features = Array.isArray(raw.features) ? raw.features : [];

const dostList = [];
const dostMap = new Map();
const gminaList = [];
const gminaMap = new Map();
const powiatList = [];
const powiatMap = new Map();
const wojList = [];
const wojMap = new Map();

function intern(list, map, value) {
  const normalized = value || '';
  if (map.has(normalized)) return map.get(normalized);
  const idx = list.length;
  list.push(normalized);
  map.set(normalized, idx);
  return idx;
}

const items = [];
for (const feature of features) {
  const coords = feature?.geometry?.coordinates;
  if (!Array.isArray(coords) || coords.length < 2) continue;
  const lng = Number(coords[0]);
  const lat = Number(coords[1]);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;

  const props = feature.properties || {};
  items.push([
    Math.round(lng * 1e6) / 1e6,
    Math.round(lat * 1e6) / 1e6,
    props.adres || '',
    intern(dostList, dostMap, props.dostepnosc),
    intern(gminaList, gminaMap, props.gmina),
    intern(powiatList, powiatMap, props.powiat),
    intern(wojList, wojMap, props.wojewodztwo),
    props.id || '',
  ]);
}

fs.mkdirSync(targetDir, { recursive: true });
const payload = {
  v: 1,
  defaultName: 'Miejsce ochronne',
  defaultKind: 'Obiekt ochrony ludności',
  dost: dostList,
  gmina: gminaList,
  powiat: powiatList,
  woj: wojList,
  items,
};

fs.writeFileSync(targetPath, JSON.stringify(payload));
const srcSize = fs.statSync(sourcePath).size;
const outSize = fs.statSync(targetPath).size;
console.log(
  `Generated ${targetPath} (${items.length} shelters): ${(srcSize / 1048576).toFixed(2)} MB -> ${(outSize / 1048576).toFixed(2)} MB`
);
