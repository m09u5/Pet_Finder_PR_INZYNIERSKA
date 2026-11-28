import { useState } from "react";
import type { PublicOffer } from "@pet-finder/shared";
import { useInvalidateBreedings } from "@/hooks/useInvalidateBreedings";
import { apiFetch, ApiError } from "@/lib/api";
import type { UseEditOfferResult } from "./offer-list-item.types";
import { toOfferFormState, toOfferPayload } from "@/components/offers/form/shared/offer-form.utils";
import { useOfferForm } from "@/components/offers/form/shared/useOfferForm";

export function useEditOffer(offer: PublicOffer): UseEditOfferResult {
  const invalidateBreedings = useInvalidateBreedings();
  const { form, setField, replaceForm } = useOfferForm(() => toOfferFormState(offer));
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startEditing() {
    replaceForm(toOfferFormState(offer));
    setError(null);
    setIsEditing(true);
  }

  async function submit() {
    setError(null);
    setSaving(true);
    try {
      await apiFetch(`/api/offers/${offer.id}`, {
        method: "PUT",
        body: JSON.stringify(toOfferPayload(form)),
      });
      await invalidateBreedings();
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nie udało się zapisać zmian");
    } finally {
      setSaving(false);
    }
  }

  return {
    form,
    setField,
    error,
    saving,
    submit,
    isEditing,
    startEditing,
    cancel: () => setIsEditing(false),
  };
}
