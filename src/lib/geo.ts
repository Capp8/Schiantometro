import { TAXI_CITIES, type TaxiCity } from '../data/taxi.ts';

export interface Coords {
  lat: number;
  lon: number;
}

export interface Hospital extends Coords {
  id: string;
  name: string;
  distance: number;
  hasER: boolean;
  phone: string | null;
}

export function distanceKm(a: Coords, b: Coords): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function locate(): Promise<Coords> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Il tuo browser non supporta la geolocalizzazione.'));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude }),
      (err) =>
        reject(
          new Error(
            err.code === err.PERMISSION_DENIED
              ? 'Permesso alla posizione negato. Puoi riattivarlo dalle impostazioni del browser.'
              : 'Posizione non disponibile. Riprova tra poco.',
          ),
        ),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  });
}

export function nearestTaxi(here: Coords, maxKm = 60): { city: TaxiCity; distance: number } | null {
  let best: { city: TaxiCity; distance: number } | null = null;
  for (const city of TAXI_CITIES) {
    const distance = distanceKm(here, city);
    if (distance <= maxKm && (!best || distance < best.distance)) best = { city, distance };
  }
  return best;
}

/**
 * I telefoni su OpenStreetMap li può modificare chiunque: si tiene solo il primo
 * numero e solo se è davvero un numero, così nel link tel: non finiscono codici USSD.
 */
export function cleanPhone(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const first = raw.split(/[;,/]/)[0].trim();
  if (!/^\+?[\d\s().-]+$/.test(first)) return null;
  const digits = first.replace(/[^\d+]/g, '');
  return /^\+?\d{3,15}$/.test(digits) ? digits : null;
}

const RADIUS_KM = 15;

export function parseHospitals(data: unknown, here: Coords): Hospital[] {
  const elements = (data as { elements?: unknown })?.elements;
  if (!Array.isArray(elements)) return [];
  const list: Hospital[] = [];
  for (const el of elements) {
    const lat = el?.lat ?? el?.center?.lat;
    const lon = el?.lon ?? el?.center?.lon;
    if (typeof lat !== 'number' || typeof lon !== 'number') continue;
    const tags = el.tags ?? {};
    if (tags.emergency === 'no') continue;
    const distance = distanceKm(here, { lat, lon });
    if (distance > RADIUS_KM) continue;
    const name = tags['name:it'] ?? tags.name;
    list.push({
      id: `${el.type}/${el.id}`,
      name: typeof name === 'string' && name.trim() ? name.slice(0, 120) : 'Ospedale senza nome',
      lat,
      lon,
      distance,
      hasER: tags.emergency === 'yes',
      phone: cleanPhone(tags['emergency:phone'] ?? tags.phone ?? tags['contact:phone']),
    });
  }
  // Prima chi dichiara un pronto soccorso, poi il più vicino.
  return list.sort((a, b) => Number(b.hasER) - Number(a.hasER) || a.distance - b.distance).slice(0, 4);
}

export async function fetchHospitals(here: Coords): Promise<Hospital[]> {
  // Al server va una posizione arrotondata a circa 1 km; le distanze esatte si calcolano qui.
  const lat = here.lat.toFixed(2);
  const lon = here.lon.toFixed(2);
  const query = `[out:json][timeout:10];nwr["amenity"="hospital"](around:${(RADIUS_KM + 1) * 1000},${lat},${lon});out center;`;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: new URLSearchParams({ data: query }),
    credentials: 'omit',
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Overpass ${res.status}`);
  return parseHospitals(await res.json(), here);
}

export function mapsDirections({ lat, lon }: Coords): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
}
