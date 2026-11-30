import type { PublicBreedingSearchResult } from "@pet-finder/shared";

export interface BreedingsGridProps {
  breedings: PublicBreedingSearchResult[];
  isLoading: boolean;
  hasError: boolean;
}
