import { BreedingResultCard } from "@/components/breedings/breeding-result-card/BreedingResultCard";
import type { BreedingsListProps } from "./breedings-list.types";

export function BreedingsList({ breedings, isLoading, hasError }: BreedingsListProps) {
  if (isLoading) return <p>Ładowanie...</p>;
  if (hasError) return <p className="text-red-600">Nie udało się pobrać hodowli.</p>;
  if (breedings.length === 0) return <p>Brak hodowli z ofertami spełniającymi kryteria.</p>;

  return (
    <ul className="flex flex-col gap-3">
      {breedings.map((breeding) => (
        <li key={breeding.id}>
          <BreedingResultCard breeding={breeding} />
        </li>
      ))}
    </ul>
  );
}
