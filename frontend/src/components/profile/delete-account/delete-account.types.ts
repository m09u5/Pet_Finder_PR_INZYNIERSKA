import type { UserRole } from "@pet-finder/shared";

export interface DeleteAccountProps {
  role: UserRole;
}

export interface UseDeleteAccountResult {
  isConfirming: boolean;
  deleting: boolean;
  error: string | null;
  askForConfirmation: () => void;
  cancel: () => void;
  confirm: () => Promise<void>;
}
