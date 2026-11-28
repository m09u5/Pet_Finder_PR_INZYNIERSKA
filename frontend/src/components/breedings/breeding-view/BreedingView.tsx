import clsx from "clsx";
import { BreedingHeader } from "@/components/breedings/breeding-header/BreedingHeader";
import { MessageBreederButton } from "@/components/breedings/message-breeder-button/MessageBreederButton";
import { EditableGallery } from "@/components/images/editable-gallery/EditableGallery";
import { AddOfferForm } from "@/components/offers/form/add-offer-form/AddOfferForm";
import { OfferListItem } from "@/components/offers/offer-list-item/OfferListItem";
import { mutedTextClass, offerPanelClass, whiteBoxClass } from "@/styles/theme";
import type { BreedingViewProps } from "./breeding-view.types";
import { getMainGallery, getOffersHeading } from "./breeding-view.utils";

export function BreedingView({ breeding, isOwner }: BreedingViewProps) {
  const gallery = getMainGallery(breeding.images, breeding.offers);
  const canPublish = isOwner && breeding.verificationStatus === "VERIFIED";

  return (
    <div className={offerPanelClass}>
      <div className="grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div>
          <EditableGallery
            variant="hero"
            images={gallery.images}
            alt={breeding.name}
            editable={canPublish}
            deletable={gallery.isOwnGallery}
            uploadUrl="/api/breedings/me/images"
          />
        </div>

        <div className="p-6 flex flex-col gap-6">
          <BreedingHeader breeding={breeding} editable={isOwner} />
          {!isOwner && <MessageBreederButton breedingId={breeding.id} />}
        </div>
      </div>

      <section className="px-4 py-8 sm:px-14 flex flex-col gap-8">
        <h2 className={clsx(whiteBoxClass, "self-center px-20 text-2xl text-center")}>
          {getOffersHeading(breeding.offers)}
        </h2>

        {breeding.offers.map((offer) => (
          <OfferListItem key={offer.id} offer={offer} editable={isOwner} />
        ))}

        {breeding.offers.length === 0 && (
          <p className={clsx(mutedTextClass, "text-center")}>
            {isOwner ? "Nie masz jeszcze żadnych ofert." : "Ta hodowla nie ma teraz żadnych ofert."}
          </p>
        )}

        {isOwner && !canPublish && (
          <p className={clsx(mutedTextClass, "text-center")}>Zdjęcia i oferty dodasz po zweryfikowaniu hodowli.</p>
        )}

        {canPublish && <AddOfferForm />}
      </section>
    </div>
  );
}
