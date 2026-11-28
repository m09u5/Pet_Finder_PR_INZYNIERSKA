"use client";

import clsx from "clsx";
import { useAuth } from "@/context/AuthContext";
import { offerPageClass, pageClass } from "@/styles/theme";
import type { OfferPageProps } from "./offer-page.types";
import { OfferView } from "./OfferView";
import { useOffer } from "./useOffer";

export function OfferPage({ offerId }: OfferPageProps) {
  const { user } = useAuth();
  const { data, isLoading, error } = useOffer(offerId);

  if (isLoading) return <p className={pageClass}>Ładowanie...</p>;
  if (error || !data) return <p className={clsx(pageClass, "text-red-600")}>Nie znaleziono oferty.</p>;

  return (
    <div className={offerPageClass}>
      <OfferView offer={data.offer} isOwner={user?.id === data.offer.breeding.ownerId} />
    </div>
  );
}
