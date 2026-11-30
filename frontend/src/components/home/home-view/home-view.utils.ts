import type { PublicBreedingSearchResult } from "@pet-finder/shared";
import { formatDistance } from "@/lib/formatDistance";

export function getDistanceText(breeding: PublicBreedingSearchResult) {
  return breeding.distanceKm !== null ? formatDistance(breeding.distanceKm) : "";
}

export function getStartingPriceText(breeding: PublicBreedingSearchResult) {
  return `już od ${breeding.minPrice} zł`;
}
