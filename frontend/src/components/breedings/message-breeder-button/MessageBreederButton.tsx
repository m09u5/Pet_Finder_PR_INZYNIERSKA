"use client";

import clsx from "clsx";
import { useAuth } from "@/context/AuthContext";
import { buttonClass, errorTextClass } from "@/styles/theme";
import type { MessageBreederButtonProps } from "./message-breeder-button.types";
import { useStartConversation } from "./useStartConversation";

export function MessageBreederButton({ breedingId }: MessageBreederButtonProps) {
  const { user } = useAuth();
  const { start, starting, error } = useStartConversation(breedingId);

  if (user?.role !== "CUSTOMER") return null;

  return (
    <div>
      <button type="button" onClick={start} disabled={starting} className={buttonClass({ fullWidth: true })}>
        {starting ? "Otwieranie..." : "Napisz do hodowcy"}
      </button>
      {error && <p className={clsx(errorTextClass, "mt-1")}>{error}</p>}
    </div>
  );
}
