import { useState } from "react";
import { useInvalidateBreedings } from "@/hooks/useInvalidateBreedings";
import { apiFetch, ApiError } from "@/lib/api";
import type { UseEditDescriptionResult } from "./breeding-description.types";

export function useEditDescription(description: string | null): UseEditDescriptionResult {
  const invalidateBreedings = useInvalidateBreedings();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(description ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startEditing() {
    setDraft(description ?? "");
    setError(null);
    setIsEditing(true);
  }

  async function save() {
    setError(null);
    setSaving(true);
    try {
      await apiFetch("/api/breedings/me", {
        method: "PATCH",
        body: JSON.stringify({ description: draft || undefined }),
      });
      await invalidateBreedings();
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Nie udało się zapisać opisu");
    } finally {
      setSaving(false);
    }
  }

  return {
    isEditing,
    draft,
    error,
    saving,
    setDraft,
    startEditing,
    cancel: () => setIsEditing(false),
    save,
  };
}
