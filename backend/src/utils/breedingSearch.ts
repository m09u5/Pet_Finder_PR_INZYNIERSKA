import { BreedingSort, type PublicBreedingSearchResult } from "@pet-finder/shared";
import type { BreedingPage } from "../repositories/breeding.repository";
import { toPublicBreeding } from "./publicBreeding";
import { PLACEHOLDER_IMAGE, toPublicImage } from "./publicImage";

function getAvailableOffers(breeding: BreedingPage) {
  return breeding.offers.filter((offer) => offer.status === "AVAILABLE");
}

function getNewestOfferTime(breeding: BreedingPage) {
  return Math.max(...getAvailableOffers(breeding).map((offer) => offer.createdAt.getTime()));
}

export function toSearchResult(breeding: BreedingPage, distanceKm: number | null) {
  const available = getAvailableOffers(breeding);
  const cover = breeding.images[0] ?? available.flatMap((offer) => offer.images)[0];
  const prices = available.map((offer) => offer.price.toNumber());
  const result: PublicBreedingSearchResult = {
    ...toPublicBreeding(breeding),
    coverImage: cover ? toPublicImage(cover) : PLACEHOLDER_IMAGE,
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
    availableOffers: available.length,
    distanceKm,
  };
  return { result, newestOfferTime: getNewestOfferTime(breeding) };
}

export function sortSearchResults(entries: ReturnType<typeof toSearchResult>[], sort: BreedingSort) {
  return [...entries].sort((a, b) => {
    switch (sort) {
      case BreedingSort.PRICE_ASC:
        return a.result.minPrice - b.result.minPrice;
      case BreedingSort.PRICE_DESC:
        return b.result.minPrice - a.result.minPrice;
      case BreedingSort.DISTANCE:
        return (a.result.distanceKm ?? Infinity) - (b.result.distanceKm ?? Infinity);
      default:
        return b.newestOfferTime - a.newestOfferTime;
    }
  });
}
