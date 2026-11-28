import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { OfferResponse } from "./offer-page.types";

export function useOffer(offerId: string) {
  return useQuery({
    queryKey: ["offer", offerId],
    queryFn: () => apiFetch<OfferResponse>(`/api/offers/${offerId}`),
  });
}
