import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { VerificationStatus } from "@pet-finder/shared";
import type { VerificationDecision } from "@/components/admin/breeding-verification-card/breeding-verification-card.types";
import { apiFetch } from "@/lib/api";
import type { BreedingVerificationResponse, UseBreedingVerificationResult } from "./breeding-verification.types";
import { PAGE_SIZE } from "./breeding-verification.utils";

export function useBreedingVerification(): UseBreedingVerificationResult {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<VerificationStatus>("PENDING");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-breedings", status, page],
    queryFn: () =>
      apiFetch<BreedingVerificationResponse>(`/api/admin/breedings?status=${status}&page=${page}&limit=${PAGE_SIZE}`),
  });
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;
  if (data && page > totalPages) setPage(totalPages);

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
    page,
    totalPages,
    breedings: data?.items,
    isLoading,
    setPage,
    setStatus: (next) => {
      setStatus(next);
      setPage(1);
    },
    decide: (id, decision) => mutation.mutate({ id, decision }),
  };
}
