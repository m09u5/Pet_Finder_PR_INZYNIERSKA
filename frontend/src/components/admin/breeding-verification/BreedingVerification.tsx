"use client";

import { BreedingVerificationCard } from "@/components/admin/breeding-verification-card/BreedingVerificationCard";
import { Pagination } from "@/components/ui/pagination/Pagination";
import { ToggleGroup } from "@/components/ui/toggle-group/ToggleGroup";
import { listClass, pageClass, pageTitleClass } from "@/styles/theme";
import { STATUS_OPTIONS } from "./breeding-verification.utils";
import { useBreedingVerification } from "./useBreedingVerification";

export function BreedingVerification() {
  const { status, page, totalPages, breedings, isLoading, setPage, setStatus, decide } = useBreedingVerification();

  return (
    <div className={pageClass}>
      <h1 className={pageTitleClass}>Weryfikacja hodowli</h1>
      <ToggleGroup options={STATUS_OPTIONS} value={status} onChangeAction={setStatus} className="mb-4" />
      {isLoading ? (
        <p>Ładowanie...</p>
      ) : (
        <div className={listClass}>
          {breedings?.map((breeding) => (
            <BreedingVerificationCard
              key={breeding.id}
              breeding={breeding}
              onDecisionAction={(decision) => decide(breeding.id, decision)}
            />
          ))}
          {breedings?.length === 0 && <p>Brak hodowli w tym statusie.</p>}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} onPageChangeAction={setPage} />
    </div>
  );
}
