"use client";

import clsx from "clsx";
import Link from "next/link";
import { useMyBreeding } from "@/components/breedings/breeding-dashboard/useMyBreeding";
import { BreedingLogo } from "@/components/breedings/breeding-logo/BreedingLogo";
import { VERIFICATION_STATUS_LABELS } from "@/components/profile/shared/profile.utils";
import { buttonClass, cardClass, cardTitleClass, mutedTextClass, statusBadgeClass } from "@/styles/theme";

export function BreedingSummary() {
  const { data } = useMyBreeding();
  if (!data) return null;

  const { breeding } = data;

  return (
    <section className={cardClass}>
      <h2 className={clsx(cardTitleClass, "mb-3")}>Twoja hodowla</h2>
      <div className="flex flex-wrap items-center gap-4">
        <BreedingLogo logoUrl={breeding.logoUrl} breedingName={breeding.name} />
        <div className="min-w-0 flex-1">
          <p className="font-medium text-gray-900 break-words">{breeding.name}</p>
          <p className={mutedTextClass}>
            {breeding.street}, {breeding.postalCode} {breeding.city}
          </p>
          <span
            className={clsx(
              statusBadgeClass,
              "mt-2",
              breeding.verificationStatus === "VERIFIED" && "bg-emerald-100 text-emerald-800",
              breeding.verificationStatus === "PENDING" && "bg-amber-100 text-amber-800",
              breeding.verificationStatus === "REJECTED" && "bg-red-100 text-red-700",
            )}
          >
            {VERIFICATION_STATUS_LABELS[breeding.verificationStatus]}
          </span>
        </div>
        <Link href="/breeder/breeding" className={buttonClass({ variant: "outline" })}>
          Przejdź do hodowli
        </Link>
      </div>
    </section>
  );
}
