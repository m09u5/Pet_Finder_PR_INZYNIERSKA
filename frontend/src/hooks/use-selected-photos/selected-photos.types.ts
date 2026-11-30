export interface SelectedPhoto {
  file: File;
  previewUrl: string;
}

export interface UseSelectedPhotosResult {
  photos: SelectedPhoto[];
  photoError: string | null;
  addPhotos: (files: File[]) => void;
  removePhoto: (previewUrl: string) => void;
  clearPhotos: () => void;
}
