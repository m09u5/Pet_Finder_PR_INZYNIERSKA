import type { OfferStatus } from "@pet-finder/shared";

export const OFFER_STATUS_LABELS: Record<Exclude<OfferStatus, "AVAILABLE">, string> = {
  RESERVED: "Rezerwacja w toku",
  SOLD: "Sprzedane",
  INACTIVE: "Oferta wyłączona",
};

const SPECIES_LABELS: Record<string, string> = {
  cat: "Kot",
  dog: "Pies",
  rabbit: "Królik",
  hamster: "Chomik",
  parrot: "Papuga",
};

export function capitalize(value: string) {
  return value.charAt(0).toLocaleUpperCase("pl-PL") + value.slice(1);
}

export function getSpeciesLabel(species: string) {
  return SPECIES_LABELS[species.toLowerCase()] ?? capitalize(species);
}
