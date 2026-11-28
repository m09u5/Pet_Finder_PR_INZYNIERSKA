import { BreedingResultCard } from "@/components/breedings/breeding-result-card/BreedingResultCard";
import type { BreedingsGridProps } from "./breedings-grid.types";

export function BreedingsGrid({ breedings, isLoading, hasError }: BreedingsGridProps) {
  if (isLoading) return <p>Ładowanie...</p>;
  if (hasError) return <p className="text-red-600">Nie udało się pobrać hodowli.</p>;
  if (breedings.length === 0) return <p>Brak hodowli z ofertami spełniającymi kryteria.</p>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {breedings.map((breeding) => (
        <BreedingResultCard key={breeding.id} breeding={breeding} />
      ))}
    </div>
  );
}
