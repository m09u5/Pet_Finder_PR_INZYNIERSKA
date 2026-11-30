"use client";

import { IconButton } from "@/components/ui/icon-button/IconButton";
import { PlusIcon } from "@/components/ui/icons/PlusIcon";
import { OfferDetailsEditor } from "@/components/offers/offer-details-editor/OfferDetailsEditor";
import { OfferPhotoPicker } from "@/components/offers/form/offer-photo-picker/OfferPhotoPicker";
import { useAddOffer } from "./useAddOffer";

export function AddOfferForm() {
  const controller = useAddOffer();

  if (!controller.isOpen) {
    return (
      <IconButton label="Dodaj ofertę" className="self-center w-12 h-12" onClickAction={controller.open}>
        <PlusIcon />
      </IconButton>
    );
  }

  return (
    <article className="flex flex-col sm:flex-row gap-3">
      <div className="w-full sm:w-56 shrink-0">
        <OfferPhotoPicker
          photos={controller.photos}
          disabled={controller.saving}
          onAddAction={controller.addPhotos}
          onRemoveAction={controller.removePhoto}
        />
      </div>
      <OfferDetailsEditor
        form={controller.form}
        error={controller.error}
        saving={controller.saving}
        submitLabel="Dodaj ofertę"
        onChangeAction={controller.setField}
        onSubmitAction={controller.submit}
        onCancelAction={controller.cancel}
      />
    </article>
  );
}
