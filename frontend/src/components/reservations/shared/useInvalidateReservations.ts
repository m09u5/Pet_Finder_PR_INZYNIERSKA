import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useInvalidateBreedings } from "@/hooks/useInvalidateBreedings";

export function useInvalidateReservations() {
  const queryClient = useQueryClient();
  const invalidateBreedings = useInvalidateBreedings();

  return useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["my-reservations"] }),
      queryClient.invalidateQueries({ queryKey: ["incoming-reservations"] }),
      queryClient.invalidateQueries({ queryKey: ["reservation"] }),
      invalidateBreedings(),
    ]);
  }, [queryClient, invalidateBreedings]);
}
