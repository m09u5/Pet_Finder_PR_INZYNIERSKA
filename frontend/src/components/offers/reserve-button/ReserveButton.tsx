"use client";

import { buttonClass } from "@/styles/theme";
import type { ReserveButtonProps } from "./reserve-button.types";
import { useReserveOffer } from "./useReserveOffer";

export function ReserveButton({ offerId }: ReserveButtonProps) {
  const { reserve, reserving, error } = useReserveOffer(offerId);

  return (
    <div>
      <button type="button" onClick={reserve} disabled={reserving} className={buttonClass()}>
        {reserving ? "Rezerwowanie..." : "Zarezerwuj"}
      </button>
      {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
    </div>
  );
}
