import type { ReactNode } from "react";
import type { PublicOffer } from "@pet-finder/shared";

export interface OfferDetailsProps {
  offer: PublicOffer;
  href?: string;
  headerAction?: ReactNode;
  children?: ReactNode;
}
