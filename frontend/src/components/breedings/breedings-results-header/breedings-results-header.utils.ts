import { pluralize } from "@/lib/pluralize";

export function getResultsTitle(total: number | null) {
  if (total === null) return "Wyniki wyszukiwania";
  return `Znaleźliśmy ${total} ${pluralize(total, "hodowlę", "hodowle", "hodowli")}`;
}
