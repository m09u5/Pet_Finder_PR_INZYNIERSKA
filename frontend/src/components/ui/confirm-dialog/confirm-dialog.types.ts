import type { ReactNode } from "react";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  confirmLabel: string;
  busy: boolean;
  error: string | null;
  onConfirmAction: () => void;
  onCancelAction: () => void;
  children: ReactNode;
}
