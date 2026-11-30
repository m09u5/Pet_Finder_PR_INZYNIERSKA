import clsx from "clsx";
import Link from "next/link";
import { OfferParameters } from "@/components/offers/offer-parameters/OfferParameters";
import { OFFER_STATUS_LABELS } from "@/components/offers/shared/offer.utils";
import { statusBadgeClass, whiteBoxClass } from "@/styles/theme";
import type { OfferDetailsProps } from "./offer-details.types";

export function OfferDetails({ offer, href, headerAction, children }: OfferDetailsProps) {
  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <div className="flex items-center gap-3">
        <h3 className="min-w-0 bg-gray-200 rounded-2xl px-10 py-3 text-2xl break-words">
          {href ? (
            <Link href={href} className="hover:underline">
              {offer.name}
            </Link>
          ) : (
            offer.name
          )}
        </h3>
        {headerAction}
        {offer.status !== "AVAILABLE" && (
          <span className={clsx(statusBadgeClass, "bg-gray-200 text-gray-600")}>
            {OFFER_STATUS_LABELS[offer.status]}
          </span>
        )}
      </div>

      <div className={clsx(whiteBoxClass, "flex-1 flex flex-col gap-4 text-sm")}>
        {offer.description && <p className="whitespace-pre-line">{offer.description}</p>}

        <OfferParameters offer={offer} />

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <p className="text-xl">{offer.price} zł</p>
          {children}
        </div>
      </div>
    </div>
  );
}
