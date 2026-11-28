import { useCallback } from "react";
import { useInvalidateBreedings } from "@/hooks/useInvalidateBreedings";
import { apiFetch } from "@/lib/api";

export function useDeleteImage() {
  const invalidateBreedings = useInvalidateBreedings();

  return useCallback(
    async (imageId: string) => {
      await apiFetch(`/api/images/${imageId}`, { method: "DELETE" });
      await invalidateBreedings();
    },
    [invalidateBreedings],
  );
}
