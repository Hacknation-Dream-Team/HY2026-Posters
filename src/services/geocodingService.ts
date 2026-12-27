export interface GeocodeResult {
  lat: number;
  lng: number;
  shortAddress: string;
  displayName: string;
}

const COORD_REGEX = /^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/;

/**
 * Resolves an address string or raw "lat, lng" coordinates directly in the browser.
 */
export async function searchAddress(query: string): Promise<GeocodeResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const coordMatch = trimmed.match(COORD_REGEX);
  if (coordMatch) {
    const lat = parseFloat(coordMatch[1]);
    const lng = parseFloat(coordMatch[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return [
        {
          lat,
          lng,
          shortAddress: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          displayName: `Współrzędne geograficzne: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        },
      ];
    }
  }

  const url = `https://nominatim.openstreetmap.org/search?format=json&accept-language=pl&countrycodes=pl&addressdetails=1&limit=5&q=${encodeURIComponent(
    trimmed
  )}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Błąd geokodowania Nominatim: ${response.status}`);
  }

  const data = (await response.json()) as Array<{
    lat: string;
    lon: string;
    display_name: string;
    address?: Record<string, string>;
  }>;

  return data.map((item) => ({
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
    shortAddress: formatNominatimShortAddress(item.address, item.display_name),
    displayName: item.display_name,
  }));
}

/**
 * Performs client-side reverse geocoding via OpenStreetMap Nominatim.
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&accept-language=pl&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = (await response.json()) as {
      display_name?: string;
      address?: Record<string, string>;
    };

    const resolved = formatNominatimShortAddress(data.address, data.display_name);
    return resolved || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  } catch (err) {
    console.warn('Błąd reverse geocode:', err);
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
}

function formatNominatimShortAddress(address?: Record<string, string>, displayName?: string): string {
  if (address) {
    const street = address.road || address.pedestrian || address.street || address.neighbourhood || '';
    const house = address.house_number || '';
    const city = address.city || address.town || address.village || address.municipality || '';
    const parts: string[] = [];
    if (street) parts.push(house ? `${street} ${house}` : street);
    if (city && !parts.includes(city)) parts.push(city);
    if (parts.length > 0) return parts.join(', ');
  }

  if (displayName) {
    return displayName.split(',').slice(0, 3).join(',').trim();
  }

  return '';
}
