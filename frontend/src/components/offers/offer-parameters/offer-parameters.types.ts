import type { PublicOffer } from "@pet-finder/shared";

export interface OfferParametersProps {
  offer: PublicOffer;
}

export interface OfferParameter {
  label: string;
  value: string;
}
