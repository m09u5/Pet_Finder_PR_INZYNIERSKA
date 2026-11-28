import type { OfferFormController } from "@/components/offers/form/shared/offer-form-shared.types";
import type { UseSelectedPhotosResult } from "@/hooks/use-selected-photos/selected-photos.types";

export interface UseAddOfferResult
  extends OfferFormController,
    Pick<UseSelectedPhotosResult, "photos" | "addPhotos" | "removePhoto"> {
  isOpen: boolean;
  open: () => void;
}
