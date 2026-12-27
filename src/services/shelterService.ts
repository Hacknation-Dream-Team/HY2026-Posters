import type {
  NearestShelter,
  ShelterFeatureProperties,
  ShelterGeoJsonCollection,
  ShelterGeoJsonFeature,
  ShelterPoint,
} from '../types/poster';

interface CompactShelterPayloadV1 {
  v: 1;
  defaultName?: string;
  defaultKind?: string;
  dost: string[];
  gmina: string[];
  powiat: string[];
  woj: string[];
  items: [number, number, string, number, number, number, number, string][];
}

interface CompactShelterPayloadV2 {
  v: 2;
  meta?: {
    source?: string;
    sourceModified?: string | null;
    syncedAt?: string;
    count?: number;
  };
  nazwa: string[];
  rodzaj: string[];
  dost: string[];
  gmina: string[];
  powiat: string[];
  woj: string[];
  items: [number, number, string, number, number, number, number, string, number, number][];
}

type CompactShelterPayload = CompactShelterPayloadV1 | CompactShelterPayloadV2;

export interface LoadedShelterDatabase {
  points: ShelterPoint[];
  coordsFlat: Float64Array;
  geojson: ShelterGeoJsonCollection<ShelterFeatureProperties>;
  totalCount: number;
  sourceModified: string | null;
  syncedAt: string | null;
}

let cachedPromise: Promise<LoadedShelterDatabase> | null = null;

function buildIndexFromPoints(
  points: ShelterPoint[],
  sourceModified: string | null = null,
  syncedAt: string | null = null
): LoadedShelterDatabase {
  const count = points.length;
  const coordsFlat = new Float64Array(count * 2);
  const features: ShelterGeoJsonFeature<ShelterFeatureProperties>[] = new Array(count);

  for (let i = 0; i < count; i++) {
    const p = points[i];
    coordsFlat[i * 2] = p.lng;
    coordsFlat[i * 2 + 1] = p.lat;
    features[i] = {
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [p.lng, p.lat],
      },
      properties: {
        id: p.id,
        nazwa: p.nazwa,
        rodzaj: p.rodzaj,
        adres: p.adres,
        gmina: p.gmina,
        powiat: p.powiat,
        wojewodztwo: p.wojewodztwo,
        dostepnosc: p.dostepnosc,
      },
    };
  }

  return {
    points,
    coordsFlat,
    geojson: {
      type: 'FeatureCollection',
      features,
    },
    totalCount: count,
    sourceModified,
    syncedAt,
  };
}

function parseCompactPayload(payload: CompactShelterPayload): LoadedShelterDatabase {
  if (payload.v === 2) {
    const points: ShelterPoint[] = new Array(payload.items.length);
    for (let i = 0; i < payload.items.length; i++) {
      const item = payload.items[i];
      points[i] = {
        lng: item[0],
        lat: item[1],
        adres: item[2] || 'Brak dokładnego adresu',
        dostepnosc: payload.dost[item[3]] || 'Brak danych',
        gmina: payload.gmina[item[4]] || '',
        powiat: payload.powiat[item[5]] || '',
        wojewodztwo: payload.woj[item[6]] || '',
        id: item[7] || `SCH-${i}`,
        nazwa: payload.nazwa[item[8]] || 'Miejsce ochronne',
        rodzaj: payload.rodzaj[item[9]] || 'Obiekt ochrony ludności',
      };
    }
    return buildIndexFromPoints(
      points,
      payload.meta?.sourceModified || null,
      payload.meta?.syncedAt || null
    );
  }

  const defaultName = payload.defaultName || 'Miejsce ochronne';
  const defaultKind = payload.defaultKind || 'Obiekt ochrony ludności';
  const points: ShelterPoint[] = new Array(payload.items.length);

  for (let i = 0; i < payload.items.length; i++) {
    const item = payload.items[i];
    points[i] = {
      lng: item[0],
      lat: item[1],
      adres: item[2] || 'Brak dokładnego adresu',
      dostepnosc: payload.dost[item[3]] || 'Brak danych',
      gmina: payload.gmina[item[4]] || '',
      powiat: payload.powiat[item[5]] || '',
      wojewodztwo: payload.woj[item[6]] || '',
      id: item[7] || `SCH-${i}`,
      nazwa: defaultName,
      rodzaj: defaultKind,
    };
  }

  return buildIndexFromPoints(points);
}

/**
 * Loads the static JSON shelter database (synced from dane.gov.pl via GitHub Actions)
 * and builds a typed-array index for <2ms nearest-shelter lookups in the browser.
 */
export function loadShelterDatabase(): Promise<LoadedShelterDatabase> {
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    const base = import.meta.env.BASE_URL || './';
    const compactUrl = `${base}data/shelters.json`;

    const response = await fetch(compactUrl);
    if (!response.ok) {
      throw new Error(`Nie znaleziono lokalnej bazy schronów (${compactUrl}, HTTP ${response.status})`);
    }
    const data = (await response.json()) as CompactShelterPayload;
    if (!data || !Array.isArray(data.items)) {
      throw new Error('Nieprawidłowy format bazy schronów.');
    }
    return parseCompactPayload(data);
  })().catch((error) => {
    cachedPromise = null;
    throw error;
  });

  return cachedPromise;
}

export function calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function calculateWalkMinutes(distanceMeters: number): number {
  return Math.max(1, Math.ceil(distanceMeters / 75));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function findNearestShelters(
  db: LoadedShelterDatabase,
  pinLat: number,
  pinLng: number,
  count = 3
): NearestShelter[] {
  const { points, coordsFlat } = db;
  const total = points.length;
  if (total === 0) return [];

  const cosLat = Math.cos((pinLat * Math.PI) / 180);
  const top: { idx: number; distSq: number }[] = [];

  for (let i = 0; i < total; i++) {
    const lng = coordsFlat[i * 2];
    const lat = coordsFlat[i * 2 + 1];
    const dx = (lng - pinLng) * cosLat;
    const dy = lat - pinLat;
    const distSq = dx * dx + dy * dy;

    if (top.length < count) {
      top.push({ idx: i, distSq });
      if (top.length === count) {
        top.sort((a, b) => a.distSq - b.distSq);
      }
    } else if (distSq < top[count - 1].distSq) {
      top[count - 1] = { idx: i, distSq };
      top.sort((a, b) => a.distSq - b.distSq);
    }
  }

  top.sort((a, b) => a.distSq - b.distSq);

  return top.map((entry, idx) => {
    const shelter = points[entry.idx];
    const distM = calculateHaversineDistance(pinLat, pinLng, shelter.lat, shelter.lng);
    return {
      index: idx + 1,
      shelter,
      distanceMeters: distM,
      walkMinutes: calculateWalkMinutes(distM),
    };
  });
}
