"use client";

import clsx from "clsx";
import { BreedingView } from "@/components/breedings/breeding-view/BreedingView";
import { useAuth } from "@/context/AuthContext";
import { offerPageClass, pageClass } from "@/styles/theme";
import type { BreedingPageProps } from "./breeding-page.types";
import { useBreeding } from "./useBreeding";

export function BreedingPage({ breedingId }: BreedingPageProps) {
  const { user } = useAuth();
  const { data, isLoading, error } = useBreeding(breedingId);

  if (isLoading) return <p className={pageClass}>Ładowanie...</p>;
  if (error || !data) return <p className={clsx(pageClass, "text-red-600")}>Nie znaleziono hodowli.</p>;

  return (
    <div className={offerPageClass}>
      <BreedingView breeding={data.breeding} isOwner={user?.id === data.breeding.ownerId} />
    </div>
  );
}
