import { useState } from "react";
import type { OfferFormChangeHandler, OfferFormState, UseOfferFormResult } from "./offer-form-shared.types";

export function useOfferForm(initialForm: OfferFormState | (() => OfferFormState)): UseOfferFormResult {
  const [form, setForm] = useState<OfferFormState>(initialForm);

  const setField: OfferFormChangeHandler = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  return { form, setField, replaceForm: setForm };
}
