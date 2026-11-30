import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

const QUERY_KEYS = ["breeding", "my-breeding", "breedings", "offer"];

export function useInvalidateBreedings() {
  const queryClient = useQueryClient();

  return useCallback(async () => {
    await Promise.all(QUERY_KEYS.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
  }, [queryClient]);
}
