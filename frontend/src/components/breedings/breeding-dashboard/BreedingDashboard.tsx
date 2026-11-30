"use client";

import { BreedingView } from "@/components/breedings/breeding-view/BreedingView";
import { offerPageClass, pageClass } from "@/styles/theme";
import { useMyBreeding } from "./useMyBreeding";

export function BreedingDashboard() {
  const { data, isLoading } = useMyBreeding();

  if (isLoading) return <p className={pageClass}>Ładowanie...</p>;
  if (!data) return <p className={pageClass}>Nie udało się pobrać danych hodowli.</p>;

  return (
    <div className={offerPageClass}>
      <BreedingView breeding={data.breeding} isOwner />
    </div>
  );
}
