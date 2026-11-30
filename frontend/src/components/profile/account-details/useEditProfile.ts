import { useState, type FormEvent } from "react";
import type { PublicUser, UpdateProfileInput } from "@pet-finder/shared";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";
import type { UseEditProfileResult } from "./account-details.types";

function toForm(user: PublicUser): UpdateProfileInput {
  return { firstName: user.firstName, lastName: user.lastName, phone: user.phone ?? "" };
}

export function useEditProfile(user: PublicUser): UseEditProfileResult {
  const { refresh } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<UpdateProfileInput>(() => toForm(user));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startEditing() {
    setForm(toForm(user));
    setError(null);
    setIsEditing(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await apiFetch("/api/users/me", { method: "PATCH", body: JSON.stringify(form) });
      await refresh();
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nie udało się zapisać danych");
    } finally {
      setSaving(false);
    }
  }

  return {
    isEditing,
    form,
    error,
    saving,
    setField: (field, value) => setForm((current) => ({ ...current, [field]: value })),
    startEditing,
    cancel: () => setIsEditing(false),
    submit,
  };
}
