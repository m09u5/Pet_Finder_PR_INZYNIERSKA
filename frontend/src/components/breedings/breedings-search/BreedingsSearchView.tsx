"use client";

import clsx from "clsx";
import { BreedingsFilterPanel } from "@/components/breedings/breedings-filter-panel/BreedingsFilterPanel";
import { BreedingsList } from "@/components/breedings/breedings-list/BreedingsList";
import { BreedingsResultsHeader } from "@/components/breedings/breedings-results-header/BreedingsResultsHeader";
import { BreedingsSearchBar } from "@/components/breedings/breedings-search-bar/BreedingsSearchBar";
import { containerClass, grayPageClass } from "@/styles/theme";
import { useBreedingsSearch } from "./useBreedingsSearch";

export function BreedingsSearchView() {
  const search = useBreedingsSearch();

  return (
    <div className={grayPageClass}>
      <div className={clsx(containerClass, "py-6 flex flex-col gap-5")}>
        <BreedingsSearchBar
          filters={search.filters}
          hasLocation={search.hasLocation}
          locationMessage={search.locationMessage}
          onChangeAction={search.setFilter}
          onLocationTextChangeAction={search.setLocationText}
          onUseMyLocationAction={search.requestMyLocation}
        />
        <BreedingsFilterPanel
          filters={search.filters}
          onChangeAction={search.setFilter}
          onResetAction={search.resetFilters}
        />
        <BreedingsResultsHeader
          total={search.total}
          sort={search.filters.sort}
          canSortByDistance={search.hasLocation}
          onSortChangeAction={(sort) => search.setFilter("sort", sort)}
        />
        <BreedingsList breedings={search.breedings} isLoading={search.isLoading} hasError={search.hasError} />
      </div>
    </div>
  );
}
