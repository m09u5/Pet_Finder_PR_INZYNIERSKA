import type { FormEvent } from "react";
import type { BreedingFormState } from "@/components/auth/shared/register.types";
import type { SelectedPhoto } from "@/hooks/use-selected-photos/selected-photos.types";

export interface UseBecomeBreederResult {
  isOpen: boolean;
  form: BreedingFormState;
  logo: SelectedPhoto | null;
  error: string | null;
  saving: boolean;
  open: () => void;
  cancel: () => void;
  setField: (field: keyof BreedingFormState, value: string) => void;
  selectLogo: (files: File[]) => void;
  removeLogo: () => void;
  submit: (event: FormEvent) => Promise<void>;
}
