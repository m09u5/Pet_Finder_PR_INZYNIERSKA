"use client";

import Link from "next/link";
import clsx from "clsx";
import { AccountDetails } from "@/components/profile/account-details/AccountDetails";
import { BecomeBreeder } from "@/components/profile/become-breeder/BecomeBreeder";
import { BreedingSummary } from "@/components/profile/breeding-summary/BreedingSummary";
import { DeleteAccount } from "@/components/profile/delete-account/DeleteAccount";
import { ProfileHeader } from "@/components/profile/profile-header/ProfileHeader";
import { useAuth } from "@/context/AuthContext";
import { buttonClass, cardClass, cardTitleClass, grayPageClass } from "@/styles/theme";

export function ProfileView() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className={grayPageClass}>
      <div className="w-full max-w-3xl mx-auto px-4 py-8 flex flex-col gap-4">
        <ProfileHeader user={user} />
        <AccountDetails user={user} />

        {user.role !== "ADMIN" && (
          <section className={cardClass}>
            <h2 className={clsx(cardTitleClass, "mb-3")}>Twoja aktywność</h2>
            <div className="flex flex-wrap gap-2">
              <Link
                href={user.role === "BREEDER" ? "/breeder/reservations" : "/reservations"}
                className={buttonClass({ variant: "outline" })}
              >
                {user.role === "BREEDER" ? "Rezerwacje" : "Moje rezerwacje"}
              </Link>
              <Link href="/messages" className={buttonClass({ variant: "outline" })}>
                Wiadomości
              </Link>
            </div>
          </section>
        )}

        {user.role === "BREEDER" && <BreedingSummary />}
        {user.role === "CUSTOMER" && <BecomeBreeder />}
        {user.role !== "ADMIN" && <DeleteAccount role={user.role} />}
      </div>
    </div>
  );
}
