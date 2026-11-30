import type { PublicBreedingSearchResult } from "@pet-finder/shared";

export type BreedingsSex = "" | "MALE" | "FEMALE";

export type BreedingsSort = "newest" | "price_asc" | "price_desc" | "distance";

export interface BreedingsFilters {
  q: string;
  species: string;
  breed: string;
  sex: BreedingsSex;
  minPrice: string;
  maxPrice: string;
  locationText: string;
  lat: number | null;
  lng: number | null;
  radiusKm: string;
  sort: BreedingsSort;
}

export type BreedingsFilterChangeHandler = <K extends keyof BreedingsFilters>(key: K, value: BreedingsFilters[K]) => void;

export interface BreedingsSearchResponse {
  items: PublicBreedingSearchResult[];
  total: number;
}

export interface UseBreedingsSearchResult {
  filters: BreedingsFilters;
  hasLocation: boolean;
  locationMessage: string | null;
  setFilter: BreedingsFilterChangeHandler;
  setLocationText: (value: string) => void;
  requestMyLocation: () => void;
  resetFilters: () => void;
  breedings: PublicBreedingSearchResult[];
  total: number | null;
  isLoading: boolean;
  hasError: boolean;
}
