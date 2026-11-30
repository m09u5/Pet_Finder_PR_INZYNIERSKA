"use client";

import clsx from "clsx";
import type { BreedingsSort } from "@/components/breedings/breedings-search/breedings-search.types";
import { boxedFieldClass } from "@/styles/theme";
import type { BreedingsResultsHeaderProps } from "./breedings-results-header.types";
import { getResultsTitle } from "./breedings-results-header.utils";

export function BreedingsResultsHeader({
  total,
  sort,
  canSortByDistance,
  onSortChangeAction,
}: BreedingsResultsHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold text-gray-900">{getResultsTitle(total)}</h1>
      <label className="flex items-center gap-2 text-sm text-gray-600">
        Sortuj:
        <select
          className={clsx(boxedFieldClass, "w-48")}
          value={sort}
          onChange={(event) => onSortChangeAction(event.target.value as BreedingsSort)}
        >
          <option value="newest">Najnowsze</option>
          <option value="price_asc">Cena: od najniższej</option>
          <option value="price_desc">Cena: od najwyższej</option>
          <option value="distance" disabled={!canSortByDistance}>
            Najbliższe
          </option>
        </select>
      </label>
    </div>
  );
}
