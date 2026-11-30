import type { Image, Offer } from "@prisma/client";
import type { PublicOffer, PublicOfferDetails } from "@pet-finder/shared";
import type { OfferDetails } from "../repositories/offer.repository";
import { toPublicBreeding } from "./publicBreeding";
import { toPublicImages } from "./publicImage";

export function toPublicOffer(offer: Offer & { images: Image[] }): PublicOffer {
  return {
    id: offer.id,
    breedingId: offer.breedingId,
    name: offer.name,
    species: offer.species,
    breed: offer.breed,
    sex: offer.sex,
    birthDate: offer.birthDate.toISOString(),
    description: offer.description,
    motherName: offer.motherName,
    fatherName: offer.fatherName,
    price: offer.price.toNumber(),
    status: offer.status,
    images: toPublicImages(offer.images),
    createdAt: offer.createdAt.toISOString(),
  };
}

export function toPublicOfferDetails(offer: OfferDetails): PublicOfferDetails {
  return { ...toPublicOffer(offer), breeding: toPublicBreeding(offer.breeding) };
}
