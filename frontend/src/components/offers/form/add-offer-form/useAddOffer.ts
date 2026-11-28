import { useState } from "react";
import { MAX_IMAGE_COUNT } from "@pet-finder/shared";
import { useInvalidateBreedings } from "@/hooks/useInvalidateBreedings";
import { useSelectedPhotos } from "@/hooks/use-selected-photos/useSelectedPhotos";
import { apiUpload, ApiError } from "@/lib/api";
import type { UseAddOfferResult } from "./add-offer-form.types";
import { EMPTY_OFFER_FORM, toOfferPayload } from "@/components/offers/form/shared/offer-form.utils";
import { useOfferForm } from "@/components/offers/form/shared/useOfferForm";

export function useAddOffer(): UseAddOfferResult {
  const invalidateBreedings = useInvalidateBreedings();
  const { form, setField, replaceForm } = useOfferForm(EMPTY_OFFER_FORM);
  const { photos, photoError, addPhotos, removePhoto, clearPhotos } = useSelectedPhotos(MAX_IMAGE_COUNT);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit() {
    setError(null);
    if (photos.length === 0) {
      setError("Dodaj co najmniej jedno zdjęcie zwierzęcia");
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("offer", JSON.stringify(toOfferPayload(form)));
      photos.forEach((photo) => formData.append("images", photo.file));
      await apiUpload("/api/offers", formData);
      await invalidateBreedings();
      replaceForm(EMPTY_OFFER_FORM);
      clearPhotos();
      setIsOpen(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nie udało się dodać oferty");
    } finally {
      setSaving(false);
    }
  }

  return {
    form,
    setField,
    photos,
    addPhotos: (files) => {
      setError(null);
      addPhotos(files);
    },
    removePhoto,
    error: error ?? photoError,
    saving,
    submit,
    isOpen,
    open: () => setIsOpen(true),
    cancel: () => setIsOpen(false),
  };
}
