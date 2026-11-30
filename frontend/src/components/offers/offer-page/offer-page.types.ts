import type { PublicOfferDetails } from "@pet-finder/shared";

export interface OfferPageProps {
  offerId: string;
}

export interface OfferViewProps {
  offer: PublicOfferDetails;
  isOwner: boolean;
}

export interface OfferResponse {
  offer: PublicOfferDetails;
}
