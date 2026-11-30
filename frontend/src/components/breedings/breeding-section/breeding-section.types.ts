import type { PublicBreedingSearchResult } from "@pet-finder/shared";
import type { BreedingCardSize } from "@/components/breedings/breeding-card/breeding-card.types";

export interface BreedingSectionProps {
  title: string;
  queryKey: readonly unknown[];
  path: string;
  enabled?: boolean;
  size?: BreedingCardSize;
  getOverlayTextAction: (breeding: PublicBreedingSearchResult) => string;
}
