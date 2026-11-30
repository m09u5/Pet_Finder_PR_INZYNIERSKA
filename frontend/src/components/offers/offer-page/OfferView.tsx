import Link from "next/link";
import { BreedingLocationMap } from "@/components/breedings/breeding-location-map/BreedingLocationMap";
import { BreedingLogo } from "@/components/breedings/breeding-logo/BreedingLogo";
import { MessageBreederButton } from "@/components/breedings/message-breeder-button/MessageBreederButton";
import { EditableGallery } from "@/components/images/editable-gallery/EditableGallery";
import { OfferActions } from "@/components/offers/offer-actions/OfferActions";
import { OfferDetails } from "@/components/offers/offer-details/OfferDetails";
import { OfferDetailsEditor } from "@/components/offers/offer-details-editor/OfferDetailsEditor";
import { useEditOffer } from "@/components/offers/offer-list-item/useEditOffer";
import { IconButton } from "@/components/ui/icon-button/IconButton";
import { PencilIcon } from "@/components/ui/icons/PencilIcon";
import { mutedTextClass, offerPanelClass } from "@/styles/theme";
import type { OfferViewProps } from "./offer-page.types";

export function OfferView({ offer, isOwner }: OfferViewProps) {
  const controller = useEditOffer(offer);
  const { breeding } = offer;
  const breedingHref = `/breedings/${breeding.id}`;

  return (
    <div className={offerPanelClass}>
      <div className="grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div>
          <EditableGallery
            variant="hero"
            images={offer.images}
            alt={offer.name}
            editable={isOwner}
            uploadUrl={`/api/offers/${offer.id}/images`}
            minImages={1}
          />
        </div>

        <div className="p-6 flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <BreedingLogo logoUrl={breeding.logoUrl} breedingName={breeding.name} />
            <div className="min-w-0">
              <Link href={breedingHref} className="text-2xl break-words hover:underline">
                {breeding.name}
              </Link>
              <p className={mutedTextClass}>
                {breeding.city}, {breeding.street}
              </p>
            </div>
          </div>
          {breeding.latitude !== null && breeding.longitude !== null && (
            <BreedingLocationMap latitude={breeding.latitude} longitude={breeding.longitude} label={breeding.name} />
          )}
          {!isOwner && <MessageBreederButton breedingId={breeding.id} />}
          <Link href={breedingHref} className="text-sm underline">
            Zobacz wszystkie oferty tej hodowli
          </Link>
        </div>
      </div>

      <section className="px-4 py-8 sm:px-14">
        {controller.isEditing ? (
          <div className="flex">
            <OfferDetailsEditor
              form={controller.form}
              error={controller.error}
              saving={controller.saving}
              submitLabel="Zapisz zmiany"
              onChangeAction={controller.setField}
              onSubmitAction={controller.submit}
              onCancelAction={controller.cancel}
            />
          </div>
        ) : (
          <div className="flex">
            <OfferDetails
              offer={offer}
              headerAction={
                isOwner && (
                  <IconButton label={`Edytuj: ${offer.name}`} onClickAction={controller.startEditing}>
                    <PencilIcon />
                  </IconButton>
                )
              }
            >
              {!isOwner && <OfferActions offer={offer} />}
            </OfferDetails>
          </div>
        )}
      </section>
    </div>
  );
}
