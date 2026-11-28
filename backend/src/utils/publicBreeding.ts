import type { Breeding } from "@prisma/client";
import type { BreedingWithOwner, PublicBreeding, PublicBreedingPage } from "@pet-finder/shared";
import type {
  BreedingPage,
  BreedingWithOwner as BreedingRecordWithOwner,
} from "../repositories/breeding.repository";
import { toPublicImages } from "./publicImage";
import { toPublicOffer } from "./publicOffer";

export function toPublicBreeding(breeding: Breeding): PublicBreeding {
  return {
    id: breeding.id,
    ownerId: breeding.ownerId,
    name: breeding.name,
    description: breeding.description,
    verificationStatus: breeding.verificationStatus,
    street: breeding.street,
    city: breeding.city,
    postalCode: breeding.postalCode,
    logoUrl: breeding.logoUrl,
    latitude: breeding.latitude,
    longitude: breeding.longitude,
    createdAt: breeding.createdAt.toISOString(),
  };
}

export function toBreedingWithOwner(breeding: BreedingRecordWithOwner): BreedingWithOwner {
  return {
    ...toPublicBreeding(breeding),
    owner: {
      id: breeding.owner.id,
      email: breeding.owner.email,
      firstName: breeding.owner.firstName,
      lastName: breeding.owner.lastName,
    },
  };
}

export function toPublicBreedingPage(breeding: BreedingPage): PublicBreedingPage {
  return {
    ...toPublicBreeding(breeding),
    images: toPublicImages(breeding.images),
    offers: breeding.offers.map(toPublicOffer),
  };
}
