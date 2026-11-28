import type { PublicOffer } from "@pet-finder/shared";
import type { OfferFormState } from "./offer-form-shared.types";

export const EMPTY_OFFER_FORM: OfferFormState = {
  description: "",
  price: "",
  name: "",
  species: "",
  breed: "",
  sex: "FEMALE",
  birthDate: "",
  motherName: "",
  fatherName: "",
};

export function toOfferFormState(offer: PublicOffer): OfferFormState {
  return {
    description: offer.description ?? "",
    price: String(offer.price),
    name: offer.name,
    species: offer.species,
    breed: offer.breed,
    sex: offer.sex,
    birthDate: offer.birthDate.slice(0, 10),
    motherName: offer.motherName ?? "",
    fatherName: offer.fatherName ?? "",
  };
}

export function toOfferPayload(form: OfferFormState) {
  return {
    name: form.name,
    species: form.species,
    breed: form.breed,
    sex: form.sex,
    birthDate: form.birthDate,
    description: form.description || undefined,
    motherName: form.motherName,
    fatherName: form.fatherName,
    price: Number(form.price),
  };
}
