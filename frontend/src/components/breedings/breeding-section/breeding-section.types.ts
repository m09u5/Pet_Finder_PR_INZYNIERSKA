import type { PublicBreedingSearchResult } from "@pet-finder/shared";

export interface BreedingSectionProps {
  title: string;
  queryKey: readonly unknown[];
  path: string;
  enabled?: boolean;
  getOverlayTextAction: (breeding: PublicBreedingSearchResult) => string;
}
