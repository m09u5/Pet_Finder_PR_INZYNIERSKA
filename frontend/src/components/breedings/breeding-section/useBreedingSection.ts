import { useQuery } from "@tanstack/react-query";
import type { BreedingsSearchResponse } from "@/components/breedings/breedings-search/breedings-search.types";
import { apiFetch } from "@/lib/api";

export function useBreedingSection(queryKey: readonly unknown[], path: string, enabled: boolean) {
  const { data } = useQuery({
    queryKey: ["breedings", ...queryKey],
    queryFn: () => apiFetch<BreedingsSearchResponse>(path),
    enabled,
  });

  return data?.items ?? [];
}
