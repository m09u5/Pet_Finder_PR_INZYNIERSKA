import type { PublicBreedingSearchResult } from "@pet-finder/shared";

export interface BreedingsListProps {
  breedings: PublicBreedingSearchResult[];
  isLoading: boolean;
  hasError: boolean;
}
