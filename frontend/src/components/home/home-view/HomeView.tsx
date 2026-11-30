"use client";

import clsx from "clsx";
import { BreedingSection } from "@/components/breedings/breeding-section/BreedingSection";
import { useGeolocation } from "@/hooks/use-geolocation/useGeolocation";
import { containerClass } from "@/styles/theme";
import { getDistanceText, getStartingPriceText } from "./home-view.utils";

const NEAREST_RADIUS_KM = 200;

export function HomeView() {
  const { coords, status } = useGeolocation({ auto: true });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className={clsx(containerClass, "py-8")}>
        <BreedingSection
          title="Najbliżej ciebie"
          size="large"
          queryKey={["home-nearest", coords]}
          path={
            coords
              ? `/api/breedings?lat=${coords.lat}&lng=${coords.lng}&radiusKm=${NEAREST_RADIUS_KM}&sort=distance&limit=8`
              : ""
          }
          enabled={status === "granted" && coords !== null}
          getOverlayTextAction={getDistanceText}
        />
        <BreedingSection
          title="Hodowle z nowymi ofertami"
          size="large"
          queryKey={["home-newest"]}
          path="/api/breedings?sort=newest&limit=8"
          getOverlayTextAction={getStartingPriceText}
        />
        <BreedingSection
          title="Sprawdź również"
          queryKey={["home-more"]}
          path="/api/breedings?sort=price_asc&limit=8"
          getOverlayTextAction={getStartingPriceText}
        />
      </div>
    </div>
  );
}
