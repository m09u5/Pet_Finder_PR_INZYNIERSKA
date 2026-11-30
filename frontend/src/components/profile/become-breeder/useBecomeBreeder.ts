import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { BecomeBreederInput } from "@pet-finder/shared";
import type { BreedingFormState } from "@/components/auth/shared/register.types";
import { useAuth } from "@/context/AuthContext";
import { useInvalidateBreedings } from "@/hooks/useInvalidateBreedings";
import { useSelectedPhotos } from "@/hooks/use-selected-photos/useSelectedPhotos";
import { apiUpload, ApiError } from "@/lib/api";
import type { UseBecomeBreederResult } from "./become-breeder.types";

const EMPTY_FORM: BreedingFormState = { breedingName: "", street: "", city: "", postalCode: "" };

export function useBecomeBreeder(): UseBecomeBreederResult {
  const router = useRouter();
  const { refresh } = useAuth();
  const invalidateBreedings = useInvalidateBreedings();
  const { photos, photoError, addPhotos, clearPhotos } = useSelectedPhotos(1);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<BreedingFormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const logo = photos[0] ?? null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const breeding: BecomeBreederInput = {
        name: form.breedingName,
        street: form.street,
        city: form.city,
        postalCode: form.postalCode,
      };
      const formData = new FormData();
      formData.append("breeding", JSON.stringify(breeding));
      if (logo) formData.append("logo", logo.file);
      await apiUpload("/api/users/me/breeding", formData);
      await invalidateBreedings();
      await refresh();
      router.push("/breeder/breeding");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nie udało się założyć hodowli");
      setSaving(false);
    }
  }

  return {
    isOpen,
    form,
    logo,
    error: error ?? photoError,
    saving,
    open: () => setIsOpen(true),
    cancel: () => setIsOpen(false),
    setField: (field, value) => setForm((current) => ({ ...current, [field]: value })),
    selectLogo: (files) => {
      setError(null);
      addPhotos(files);
    },
    removeLogo: clearPhotos,
    submit,
  };
}
