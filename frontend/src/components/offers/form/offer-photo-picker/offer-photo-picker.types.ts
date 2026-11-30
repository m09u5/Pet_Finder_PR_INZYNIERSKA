import type { SelectedPhoto } from "@/hooks/use-selected-photos/selected-photos.types";

export interface OfferPhotoPickerProps {
  photos: SelectedPhoto[];
  disabled: boolean;
  onAddAction: (files: File[]) => void;
  onRemoveAction: (previewUrl: string) => void;
}
