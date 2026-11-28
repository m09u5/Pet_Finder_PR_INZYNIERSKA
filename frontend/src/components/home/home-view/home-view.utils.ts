import type { PublicBreedingSearchResult } from "@pet-finder/shared";
import { STATIC_BREEDER_RATING } from "@/lib/staticRating";

export function getDistanceText(breeding: PublicBreedingSearchResult) {
  return breeding.distanceKm !== null ? `tylko ${breeding.distanceKm.toFixed(0)} km` : "";
}

export function getRatingText() {
  return `★ ${STATIC_BREEDER_RATING}`;
}

export function getStartingPriceText(breeding: PublicBreedingSearchResult) {
  return `od ${breeding.minPrice} zł`;
}
