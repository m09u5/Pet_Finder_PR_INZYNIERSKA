import type { FormEvent } from "react";
import type { RegisterFormState, RegisterRole } from "@/components/auth/shared/register.types";
import type { SelectedPhoto } from "@/hooks/use-selected-photos/selected-photos.types";

export interface UseRegisterFormResult {
  role: RegisterRole;
  form: RegisterFormState;
  error: string | null;
  success: boolean;
  loading: boolean;
  logo: SelectedPhoto | null;
  selectLogo: (files: File[]) => void;
  removeLogo: () => void;
  setRole: (role: RegisterRole) => void;
  setField: (field: keyof RegisterFormState, value: string) => void;
  submit: (event: FormEvent) => Promise<void>;
}
