import type { SelectedPhoto } from "@/hooks/use-selected-photos/selected-photos.types";

export interface LogoPickerProps {
  logo: SelectedPhoto | null;
  onSelectAction: (files: File[]) => void;
  onRemoveAction: () => void;
}
