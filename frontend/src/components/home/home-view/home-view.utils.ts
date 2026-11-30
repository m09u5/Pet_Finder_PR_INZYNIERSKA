import type { PublicBreedingSearchResult } from "@pet-finder/shared";

export function getDistanceText(breeding: PublicBreedingSearchResult) {
  return breeding.distanceKm !== null ? `tylko ${breeding.distanceKm.toFixed(0)} km` : "";
}

export function getCityText(breeding: PublicBreedingSearchResult) {
  return breeding.city;
}

export function getStartingPriceText(breeding: PublicBreedingSearchResult) {
  return `od ${breeding.minPrice} zł`;
}
