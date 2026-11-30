import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useGeolocation } from "@/hooks/use-geolocation/useGeolocation";
import type { GeolocationStatus } from "@/hooks/use-geolocation/geolocation.types";
import { apiFetch } from "@/lib/api";
import type { BreedingsFilterChangeHandler, BreedingsFilters, BreedingsSearchResponse, UseBreedingsSearchResult } from "./breedings-search.types";
import {
  buildBreedingsQueryString,
  EMPTY_BREEDINGS_FILTERS,
  filtersFromSearchParams,
  hasBreedingsLocation,
} from "./breedings-search.utils";

const DEBOUNCE_MS = 350;

const LOCATION_MESSAGES: Partial<Record<GeolocationStatus, string>> = {
  loading: "Pobieranie lokalizacji...",
  denied: "Nie udało się pobrać lokalizacji",
  unsupported: "Przeglądarka nie obsługuje geolokalizacji",
};

export function useBreedingsSearch(): UseBreedingsSearchResult {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.toString();
  const [syncedUrlQuery, setSyncedUrlQuery] = useState(urlQuery);
  const [filters, setFilters] = useState<BreedingsFilters>(() => filtersFromSearchParams(searchParams));
  const geolocation = useGeolocation();
  const appliedFilters = useDebouncedValue(filters, DEBOUNCE_MS);

  const { data, isLoading, error } = useQuery({
    queryKey: ["breedings", appliedFilters],
    queryFn: () => apiFetch<BreedingsSearchResponse>(`/api/breedings?${buildBreedingsQueryString(appliedFilters)}`),
  });

  if (urlQuery !== syncedUrlQuery) {
    setSyncedUrlQuery(urlQuery);
    setFilters(filtersFromSearchParams(searchParams));
  }

  const setFilter: BreedingsFilterChangeHandler = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  function setLocationText(value: string) {
    setFilters((current) => ({ ...current, locationText: value, lat: null, lng: null }));
  }

  function requestMyLocation() {
    geolocation
      .request()
      .then((coords) => {
        setFilters((current) => ({
          ...current,
          lat: coords.lat,
          lng: coords.lng,
          locationText: "",
          radiusKm: current.radiusKm || "50",
        }));
      })
      .catch(() => undefined);
  }

  function resetFilters() {
    setFilters(EMPTY_BREEDINGS_FILTERS);
    geolocation.reset();
  }

  return {
    filters,
    hasLocation: hasBreedingsLocation(filters),
    locationMessage: LOCATION_MESSAGES[geolocation.status] ?? null,
    setFilter,
    setLocationText,
    requestMyLocation,
    resetFilters,
    breedings: data?.items ?? [],
    total: data?.total ?? null,
    isLoading,
    hasError: Boolean(error),
  };
}
