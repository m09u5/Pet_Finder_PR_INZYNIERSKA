import { useState, type FormEvent } from "react";
import type { RegisterFormState, RegisterRole } from "@/components/auth/shared/register.types";
import { useSelectedPhotos } from "@/hooks/use-selected-photos/useSelectedPhotos";
import { apiFetch, apiUpload, ApiError } from "@/lib/api";
import type { UseRegisterFormResult } from "./register-form.types";
import { initialRegisterForm, toRegisterPayload } from "./register-form.utils";

export function useRegisterForm(): UseRegisterFormResult {
  const [role, setRole] = useState<RegisterRole>("CUSTOMER");
  const [form, setForm] = useState<RegisterFormState>(initialRegisterForm);
  const { photos, photoError, addPhotos, clearPhotos } = useSelectedPhotos(1);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const logo = photos[0] ?? null;

  function setField(field: keyof RegisterFormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function register() {
    const account = JSON.stringify(toRegisterPayload(role, form));
    if (role !== "BREEDER" || !logo) {
      return apiFetch("/api/auth/register", { method: "POST", body: account });
    }

    const formData = new FormData();
    formData.append("account", account);
    formData.append("logo", logo.file);
    return apiUpload("/api/auth/register", formData);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register();
      setSuccess(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nie udało się zarejestrować");
    } finally {
      setLoading(false);
    }
  }

  return {
    role,
    form,
    error: error ?? photoError,
    success,
    loading,
    logo,
    selectLogo: (files) => {
      setError(null);
      addPhotos(files);
    },
    removeLogo: clearPhotos,
    setRole,
    setField,
    submit,
  };
}
