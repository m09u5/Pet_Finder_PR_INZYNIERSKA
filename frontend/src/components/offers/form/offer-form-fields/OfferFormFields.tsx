"use client";

import { OfferAttributeFields } from "@/components/offers/form/offer-attribute-fields/OfferAttributeFields";
import { OfferIdentityFields } from "@/components/offers/form/offer-identity-fields/OfferIdentityFields";
import { OfferParentFields } from "@/components/offers/form/offer-parent-fields/OfferParentFields";
import type { OfferFieldsProps } from "@/components/offers/form/shared/offer-form-shared.types";

export function OfferFormFields({ form, onChangeAction }: OfferFieldsProps) {
  return (
    <div className="flex flex-col gap-2">
      <OfferIdentityFields form={form} onChangeAction={onChangeAction} />
      <OfferParentFields form={form} onChangeAction={onChangeAction} />
      <OfferAttributeFields form={form} onChangeAction={onChangeAction} />
    </div>
  );
}
