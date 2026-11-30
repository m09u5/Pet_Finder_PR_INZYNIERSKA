import { env } from "../config/env";
import { buildAddressQueries } from "../utils/addressQueries";

export interface GeocodeResult {
  latitude: number;
  longitude: number;
}

interface NominatimEntry {
  lat: string;
  lon: string;
}

const NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search";
const MIN_REQUEST_INTERVAL_MS = 1100;
const cache = new Map<string, GeocodeResult | null>();
let nextRequestAt = 0;

export function parseNominatimResponse(results: NominatimEntry[]): GeocodeResult | null {
  const first = results[0];
  if (!first) return null;
  const latitude = Number(first.lat);
  const longitude = Number(first.lon);
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;
  return { latitude, longitude };
}

export async function geocodeQuery(query: string): Promise<GeocodeResult | null> {
  if (env.NODE_ENV === "test") return null;

  const key = query.trim().toLowerCase();
  if (cache.has(key)) return cache.get(key)!;

  const url = new URL(NOMINATIM_SEARCH_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");

  try {
    await waitForRequestSlot();
    const response = await fetch(url, { headers: { "User-Agent": env.NOMINATIM_USER_AGENT } });
    if (!response.ok) return null;

    const result = parseNominatimResponse((await response.json()) as NominatimEntry[]);
    cache.set(key, result);
    return result;
  } catch {
    return null;
  }
}

export async function geocodeAddress(street: string, city: string, postalCode: string): Promise<GeocodeResult | null> {
  for (const query of buildAddressQueries(street, city, postalCode)) {
    const result = await geocodeQuery(query);
    if (result) return result;
  }
  return null;
}

async function waitForRequestSlot() {
  const now = Date.now();
  const startAt = Math.max(now, nextRequestAt);
  nextRequestAt = startAt + MIN_REQUEST_INTERVAL_MS;
  if (startAt > now) {
    await new Promise((resolve) => setTimeout(resolve, startAt - now));
  }
}
