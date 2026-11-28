"use client";

import { useAuth } from "@/context/AuthContext";
import { ReserveButton } from "@/components/offers/reserve-button/ReserveButton";
import { mutedTextClass } from "@/styles/theme";
import type { OfferActionsProps } from "./offer-actions.types";

export function OfferActions({ offer }: OfferActionsProps) {
  const { user } = useAuth();

  if (offer.status !== "AVAILABLE") return null;
  if (!user) return <p className={mutedTextClass}>Zaloguj się, aby zarezerwować lub napisać do hodowcy.</p>;
  if (user.role !== "CUSTOMER") return null;

  return <ReserveButton offerId={offer.id} />;
}
