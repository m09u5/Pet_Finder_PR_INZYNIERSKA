import type { CreateOfferInput, UpdateOfferInput } from "@pet-finder/shared";
import { imageRepository, offerRepository } from "../config/repositories";
import { assertBreedingVisible } from "../utils/validators/breeding.validators";
import { requireFound } from "../utils/validators/found.validators";
import { assertHasFiles } from "../utils/validators/image.validators";
import { assertOfferOwner, assertSameSpecies } from "../utils/validators/offer.validators";
import { saveWithStoredImages } from "./image.service";

export async function getOfferById(id: string) {
  return requireFound(await offerRepository.findById(id), "Oferta nie istnieje");
}

export async function getVisibleOffer(id: string, viewer: Express.Request["user"]) {
  const offer = await getOfferById(id);
  assertBreedingVisible(offer.breeding, viewer, "Oferta nie istnieje");
  return offer;
}

export async function createOffer(breedingId: string, input: CreateOfferInput, files: Express.Multer.File[]) {
  assertHasFiles(files, "Dodaj co najmniej jedno zdjęcie zwierzęcia");
  assertSameSpecies(await offerRepository.findFirstOfBreeding(breedingId), input.offer.species);

  const { id } = await saveWithStoredImages(files, (images) =>
    offerRepository.create({ breedingId, offer: input.offer, images }),
  );
  return getOfferById(id);
}

export async function updateOffer(offerId: string, breedingId: string, input: UpdateOfferInput) {
  await getOwnedOffer(offerId, breedingId);
  await offerRepository.update(offerId, input);
  return getOfferById(offerId);
}

export async function deactivateOffer(offerId: string, breedingId: string) {
  await getOwnedOffer(offerId, breedingId);
  await offerRepository.updateStatus(offerId, "INACTIVE");
}

export async function addOfferImages(offerId: string, breedingId: string, files: Express.Multer.File[]) {
  await getOwnedOffer(offerId, breedingId);
  assertHasFiles(files);
  return saveWithStoredImages(files, (images) =>
    imageRepository.createMany(images.map((image) => ({ offerId, ...image }))),
  );
}

async function getOwnedOffer(offerId: string, breedingId: string) {
  const offer = await getOfferById(offerId);
  assertOfferOwner(offer, breedingId);
  return offer;
}
