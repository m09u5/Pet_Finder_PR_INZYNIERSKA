"use client";

import Link from "next/link";
import { OfferDetails } from "@/components/offers/offer-details/OfferDetails";
import { OfferForm } from "@/components/offers/form/offer-form/OfferForm";
import { EditableGallery } from "@/components/images/editable-gallery/EditableGallery";
import { IconButton } from "@/components/ui/icon-button/IconButton";
import { PencilIcon } from "@/components/ui/icons/PencilIcon";
import { buttonClass, whiteBoxClass } from "@/styles/theme";
import type { OfferListItemProps } from "./offer-list-item.types";
import { useEditOffer } from "./useEditOffer";

export function OfferListItem({ offer, editable }: OfferListItemProps) {
  const controller = useEditOffer(offer);
  const href = `/offers/${offer.id}`;

  if (controller.isEditing) {
    return (
      <div className={whiteBoxClass}>
        <OfferForm
          form={controller.form}
          error={controller.error}
          saving={controller.saving}
          submitLabel="Zapisz zmiany"
          onChangeAction={controller.setField}
          onSubmitAction={controller.submit}
          onCancelAction={controller.cancel}
        />
      </div>
    );
  }

  return (
    <article className="flex flex-col sm:flex-row gap-3">
      <div className="w-full sm:w-56 shrink-0">
        <EditableGallery
          variant="square"
          images={offer.images}
          alt={offer.name}
          editable={editable}
          uploadUrl={`/api/offers/${offer.id}/images`}
          minImages={1}
        />
      </div>
      <OfferDetails
        offer={offer}
        href={href}
        headerAction={
          editable && (
            <IconButton label={`Edytuj: ${offer.name}`} onClickAction={controller.startEditing}>
              <PencilIcon />
            </IconButton>
          )
        }
      >
        <Link href={href} className={buttonClass({ variant: "outline", size: "sm" })}>
          Zobacz ofertę
        </Link>
      </OfferDetails>
    </article>
  );
}
