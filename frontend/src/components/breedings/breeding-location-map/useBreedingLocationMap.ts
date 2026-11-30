import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import type { BreedingLocationMapProps } from "./breeding-location-map.types";
import { createLocationMap } from "./breeding-location-map.utils";

export function useBreedingLocationMap({ latitude, longitude, label }: BreedingLocationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: LeafletMap | null = null;
    let cancelled = false;

    import("leaflet").then((leaflet) => {
      if (cancelled || !containerRef.current) return;
      map = createLocationMap(leaflet, containerRef.current, { latitude, longitude, label });
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [latitude, longitude, label]);

  return containerRef;
}
