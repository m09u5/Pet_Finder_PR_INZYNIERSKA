import type {
  BreedingsFilterChangeHandler,
  BreedingsFilters,
} from "@/components/breedings/breedings-search/breedings-search.types";

export interface BreedingsFilterPanelProps {
  filters: BreedingsFilters;
  onChangeAction: BreedingsFilterChangeHandler;
  onResetAction: () => void;
}
