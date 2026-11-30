import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";
import type { UseDeleteAccountResult } from "./delete-account.types";

export function useDeleteAccount(): UseDeleteAccountResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { refresh } = useAuth();
  const [isConfirming, setIsConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setError(null);
    setDeleting(true);
    try {
      await apiFetch("/api/users/me", { method: "DELETE" });
      queryClient.clear();
      router.replace("/");
      await refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nie udało się usunąć konta");
      setDeleting(false);
    }
  }

  return {
    isConfirming,
    deleting,
    error,
    askForConfirmation: () => {
      setError(null);
      setIsConfirming(true);
    },
    cancel: () => setIsConfirming(false),
    confirm,
  };
}
