"use client";

import clsx from "clsx";
import { PinIcon } from "@/components/ui/icons/PinIcon";
import { SearchIcon } from "@/components/ui/icons/SearchIcon";
import { buttonClass, mutedTextClass } from "@/styles/theme";
import type { BreedingsSearchBarProps } from "./breedings-search-bar.types";

const RADIUS_OPTIONS = [20, 50, 100, 200];

const segmentClass = "flex items-center gap-2 px-4 h-14 text-gray-500";
const inputClass = "w-full min-w-0 bg-transparent text-gray-900 placeholder:text-gray-400 focus:outline-none";

export function BreedingsSearchBar({
  filters,
  hasLocation,
  locationMessage,
  onChangeAction,
  onLocationTextChangeAction,
  onUseMyLocationAction,
}: BreedingsSearchBarProps) {
  const usesCoordinates = filters.lat !== null && filters.lng !== null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col lg:flex-row bg-white border border-gray-200 rounded-xl overflow-hidden divide-y lg:divide-y-0 lg:divide-x divide-gray-200 focus-within:border-emerald-600">
        <label className={clsx(segmentClass, "flex-[3]")}>
          <SearchIcon />
          <input
            type="search"
            aria-label="Szukaj"
            placeholder="Szukaj: nazwa hodowli, gatunek, rasa..."
            className={inputClass}
            value={filters.q}
            onChange={(event) => onChangeAction("q", event.target.value)}
          />
        </label>

        <div className={clsx(segmentClass, "flex-[2]")}>
          <PinIcon />
          <input
            type="text"
            aria-label="Lokalizacja"
            placeholder={usesCoordinates ? "Moja lokalizacja" : "Cała Polska"}
            className={inputClass}
            value={filters.locationText}
            onChange={(event) => onLocationTextChangeAction(event.target.value)}
          />
          <select
            aria-label="Promień"
            className="bg-gray-100 rounded-lg text-sm text-gray-700 px-2 py-1.5 disabled:opacity-50"
            value={filters.radiusKm}
            disabled={!hasLocation}
            onChange={(event) => onChangeAction("radiusKm", event.target.value)}
          >
            <option value="">dowolnie</option>
            {RADIUS_OPTIONS.map((km) => (
              <option key={km} value={km}>
                +{km} km
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center p-2">
          <button
            type="button"
            onClick={onUseMyLocationAction}
            className={buttonClass({ className: "w-full h-10 px-5" })}
          >
            <PinIcon />
            Blisko mnie
          </button>
        </div>
      </div>

      {locationMessage && <p className={mutedTextClass}>{locationMessage}</p>}
    </div>
  );
}
