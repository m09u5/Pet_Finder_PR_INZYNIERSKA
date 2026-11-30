"use client";

import { buttonClass } from "@/styles/theme";
import { OfferFormFields } from "@/components/offers/form/offer-form-fields/OfferFormFields";
import type { OfferFormProps } from "./offer-form.types";

export function OfferForm({
  form,
  error,
  saving,
  submitLabel,
  onChangeAction,
  onSubmitAction,
  onCancelAction,
  children,
}: OfferFormProps) {
  return (
    <div className="flex flex-col gap-2">
      <OfferFormFields form={form} onChangeAction={onChangeAction} />
      {children}
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-2 mt-1">
        <button type="button" onClick={onSubmitAction} disabled={saving} className={buttonClass()}>
          {saving ? "Zapisywanie..." : submitLabel}
        </button>
        <button type="button" onClick={onCancelAction} disabled={saving} className={buttonClass({ variant: "outline" })}>
          Anuluj
        </button>
      </div>
    </div>
  );
}
