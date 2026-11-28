import type { Offer } from "@prisma/client";
import { BadRequestError, ForbiddenError } from "../AppError";

export function assertOfferOwner(offer: Offer, breedingId: string) {
  if (offer.breedingId !== breedingId) {
    throw new ForbiddenError("To nie jest Twoje ogłoszenie", "NOT_OWNER");
  }
}

export function assertSameSpecies(existingOffer: Offer | null, species: string) {
  if (existingOffer && existingOffer.species.toLowerCase() !== species.toLowerCase()) {
    throw new BadRequestError(`Ta hodowla oferuje wyłącznie gatunek: ${existingOffer.species}`, "SPECIES_MISMATCH");
  }
}
