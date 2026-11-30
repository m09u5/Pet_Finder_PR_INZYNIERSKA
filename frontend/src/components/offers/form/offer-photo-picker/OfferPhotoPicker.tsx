"use client";

import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_COUNT } from "@pet-finder/shared";
import { ImageGallery } from "@/components/images/image-gallery/ImageGallery";
import { IconUploadButton } from "@/components/ui/icon-upload-button/IconUploadButton";
import { CameraIcon } from "@/components/ui/icons/CameraIcon";
import { mutedTextClass } from "@/styles/theme";
import type { OfferPhotoPickerProps } from "./offer-photo-picker.types";

export function OfferPhotoPicker({ photos, disabled, onAddAction, onRemoveAction }: OfferPhotoPickerProps) {
  const previews = photos.map((photo) => ({ id: photo.previewUrl, url: photo.previewUrl }));

  return (
    <div className="flex flex-col gap-2">
      {previews.length > 0 ? (
        <ImageGallery
          variant="square"
          images={previews}
          alt="Wybrane zdjęcie zwierzęcia"
          onDeleteAction={disabled ? undefined : onRemoveAction}
          toolbar={
            <IconUploadButton label="Dodaj zdjęcia" multiple disabled={disabled} onSelectAction={onAddAction}>
              <CameraIcon />
            </IconUploadButton>
          }
        />
      ) : (
        <label className="aspect-square flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gray-300 bg-white text-sm text-gray-600 cursor-pointer hover:border-emerald-600 focus-within:border-emerald-600">
          <CameraIcon />
          Dodaj zdjęcia
          <input
            type="file"
            aria-label="Dodaj zdjęcia"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            multiple
            disabled={disabled}
            className="sr-only"
            onChange={(event) => {
              onAddAction(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
          />
        </label>
      )}
      <p className={mutedTextClass}>Wymagane co najmniej jedno, maksymalnie {MAX_IMAGE_COUNT}</p>
    </div>
  );
}
