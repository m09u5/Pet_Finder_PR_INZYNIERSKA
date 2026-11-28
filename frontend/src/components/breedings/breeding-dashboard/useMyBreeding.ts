import { useQuery } from "@tanstack/react-query";
import type { BreedingResponse } from "@/components/breedings/breeding-page/breeding-page.types";
import { apiFetch } from "@/lib/api";

export function useMyBreeding() {
  return useQuery({
    queryKey: ["my-breeding"],
    queryFn: () => apiFetch<BreedingResponse>("/api/breedings/me"),
  });
}
