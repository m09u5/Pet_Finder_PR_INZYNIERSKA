import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BreedingWithOwner, VerificationStatus } from "@pet-finder/shared";
import type { VerificationDecision } from "@/components/admin/breeding-verification-card/breeding-verification-card.types";
import { apiFetch } from "@/lib/api";
import type { UseBreedingVerificationResult } from "./breeding-verification.types";

export function useBreedingVerification(): UseBreedingVerificationResult {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<VerificationStatus>("PENDING");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-breedings", status],
    queryFn: () => apiFetch<{ items: BreedingWithOwner[] }>(`/api/admin/breedings?status=${status}`),
  });

  const mutation = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: VerificationDecision }) =>
      apiFetch(`/api/admin/breedings/${id}/verification`, {
        method: "PATCH",
        body: JSON.stringify({ status: decision }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-breedings"] }),
  });

  return {
    status,
    breedings: data?.items,
    isLoading,
    setStatus,
    decide: (id, decision) => mutation.mutate({ id, decision }),
  };
}
