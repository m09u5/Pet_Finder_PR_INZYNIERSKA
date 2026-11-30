import type { BreedingsFilterChangeHandler, BreedingsFilters } from "@/components/breedings/breedings-search/breedings-search.types";

export interface BreedingsFilterPanelProps {
  filters: BreedingsFilters;
  hasLocation: boolean;
  locationMessage: string | null;
  onChangeAction: BreedingsFilterChangeHandler;
  onLocationTextChangeAction: (value: string) => void;
  onUseMyLocationAction: () => void;
  onResetAction: () => void;
}
