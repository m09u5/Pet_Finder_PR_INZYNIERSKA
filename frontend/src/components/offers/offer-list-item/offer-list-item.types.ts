import type { PublicOffer } from "@pet-finder/shared";
import type { OfferFormController } from "@/components/offers/form/shared/offer-form-shared.types";

export interface OfferListItemProps {
  offer: PublicOffer;
  editable: boolean;
}

export interface UseEditOfferResult extends OfferFormController {
  isEditing: boolean;
  startEditing: () => void;
}
