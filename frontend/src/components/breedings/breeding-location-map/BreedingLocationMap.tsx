"use client";

import "leaflet/dist/leaflet.css";
import type { BreedingLocationMapProps } from "./breeding-location-map.types";
import { useBreedingLocationMap } from "./useBreedingLocationMap";

export function BreedingLocationMap(props: BreedingLocationMapProps) {
  const containerRef = useBreedingLocationMap(props);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={`Mapa z lokalizacją hodowli ${props.label}`}
      className="isolate h-56 w-full rounded-2xl overflow-hidden bg-gray-100"
    />
  );
}
