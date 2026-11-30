"use client";

import { IconButton } from "@/components/ui/icon-button/IconButton";
import { PlusIcon } from "@/components/ui/icons/PlusIcon";
import { whiteBoxClass } from "@/styles/theme";
import { OfferForm } from "@/components/offers/form/offer-form/OfferForm";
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
    <div className={whiteBoxClass}>
      <OfferForm
        form={controller.form}
        error={controller.error}
        saving={controller.saving}
        submitLabel="Dodaj ofertę"
        onChangeAction={controller.setField}
        onSubmitAction={controller.submit}
        onCancelAction={controller.cancel}
      >
        <OfferPhotoPicker
          photos={controller.photos}
          disabled={controller.saving}
          onAddAction={controller.addPhotos}
          onRemoveAction={controller.removePhoto}
        />
      </OfferForm>
    </div>
  );
}
