import type { PublicBreedingSearchResult } from "@pet-finder/shared";

export type BreedingCardSize = "regular" | "large";

export interface BreedingCardProps {
  breeding: PublicBreedingSearchResult;
  overlayText: string;
  size?: BreedingCardSize;
}
