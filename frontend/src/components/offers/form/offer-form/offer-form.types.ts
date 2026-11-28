import type { ReactNode } from "react";
import type { OfferFieldsProps } from "@/components/offers/form/shared/offer-form-shared.types";

export interface OfferFormProps extends OfferFieldsProps {
  error: string | null;
  saving: boolean;
  submitLabel: string;
  onSubmitAction: () => void;
  onCancelAction: () => void;
  children?: ReactNode;
}
