import type { OfferFieldsProps } from "@/components/offers/form/shared/offer-form-shared.types";

export interface OfferDetailsEditorProps extends OfferFieldsProps {
  error: string | null;
  saving: boolean;
  submitLabel: string;
  onSubmitAction: () => void;
  onCancelAction: () => void;
}
