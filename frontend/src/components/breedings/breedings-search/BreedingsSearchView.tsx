"use client";

import { BreedingsFilterPanel } from "@/components/breedings/breedings-filter-panel/BreedingsFilterPanel";
import { BreedingsGrid } from "@/components/breedings/breedings-grid/BreedingsGrid";
import { useBreedingsSearch } from "./useBreedingsSearch";

export function BreedingsSearchView() {
  const search = useBreedingsSearch();

  return (
    <div className="p-6">
      <BreedingsFilterPanel
        filters={search.filters}
        hasLocation={search.hasLocation}
        locationMessage={search.locationMessage}
        onChangeAction={search.setFilter}
        onLocationTextChangeAction={search.setLocationText}
        onUseMyLocationAction={search.requestMyLocation}
        onResetAction={search.resetFilters}
      />
      <BreedingsGrid breedings={search.breedings} isLoading={search.isLoading} hasError={search.hasError} />
    </div>
  );
}
