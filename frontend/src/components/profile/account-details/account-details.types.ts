import type { FormEvent } from "react";
import type { UpdateProfileInput } from "@pet-finder/shared";

export interface UseEditProfileResult {
  isEditing: boolean;
  form: UpdateProfileInput;
  error: string | null;
  saving: boolean;
  setField: (field: keyof UpdateProfileInput, value: string) => void;
  startEditing: () => void;
  cancel: () => void;
  submit: (event: FormEvent) => Promise<void>;
}
