import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { BreedingResponse } from "./breeding-page.types";

export function useBreeding(breedingId: string) {
  return useQuery({
    queryKey: ["breeding", breedingId],
    queryFn: () => apiFetch<BreedingResponse>(`/api/breedings/${breedingId}`),
  });
}
