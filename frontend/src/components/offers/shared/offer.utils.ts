import type { OfferStatus } from "@pet-finder/shared";

export const OFFER_STATUS_LABELS: Record<Exclude<OfferStatus, "AVAILABLE">, string> = {
  RESERVED: "Rezerwacja w toku",
  SOLD: "Sprzedane",
  INACTIVE: "Oferta wyłączona",
};
