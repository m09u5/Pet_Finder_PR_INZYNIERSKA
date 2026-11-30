import type { BreedingsSort } from "@/components/breedings/breedings-search/breedings-search.types";

export interface BreedingsResultsHeaderProps {
  total: number | null;
  sort: BreedingsSort;
  canSortByDistance: boolean;
  onSortChangeAction: (sort: BreedingsSort) => void;
}
