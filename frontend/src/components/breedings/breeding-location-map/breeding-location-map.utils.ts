import type * as Leaflet from "leaflet";
import type { BreedingLocationMapProps } from "./breeding-location-map.types";

const PREVIEW_ZOOM = 16;
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';
const MARKER_SVG =
  '<svg viewBox="0 0 24 36" width="28" height="42" aria-hidden="true">' +
  '<path fill="currentColor" stroke="white" stroke-width="1.5" d="M12 1C5.9 1 1 5.9 1 12c0 8.25 11 23 11 23s11-14.75 11-23C23 5.9 18.1 1 12 1Z"/>' +
  '<circle cx="12" cy="12" r="4" fill="white"/>' +
  "</svg>";

export function createLocationMap(
  leaflet: typeof Leaflet,
  container: HTMLElement,
  { latitude, longitude, label }: BreedingLocationMapProps,
) {
  const map = leaflet.map(container, { center: [latitude, longitude], zoom: PREVIEW_ZOOM, scrollWheelZoom: false });

  leaflet.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map);

  const icon = leaflet.divIcon({
    html: MARKER_SVG,
    className: "text-emerald-600",
    iconSize: [28, 42],
    iconAnchor: [14, 41],
  });
  leaflet.marker([latitude, longitude], { icon, title: label, interactive: false, keyboard: false }).addTo(map);

  return map;
}
