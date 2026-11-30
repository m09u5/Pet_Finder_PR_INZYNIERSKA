import type { PublicOffer } from "@pet-finder/shared";
import { capitalize, getSpeciesLabel } from "@/components/offers/shared/offer.utils";
import type { OfferParameter } from "./offer-parameters.types";

export function getOfferParameters(offer: PublicOffer): OfferParameter[] {
  const parameters = [
    { label: "Gatunek", value: getSpeciesLabel(offer.species) },
    { label: "Rasa", value: capitalize(offer.breed) },
    { label: "Płeć", value: offer.sex === "FEMALE" ? "Samica" : "Samiec" },
    { label: "Data urodzenia", value: new Date(offer.birthDate).toLocaleDateString("pl-PL") },
    { label: "Matka", value: offer.motherName ?? "" },
    { label: "Ojciec", value: offer.fatherName ?? "" },
  ];

  return parameters.filter((parameter) => parameter.value !== "");
}
