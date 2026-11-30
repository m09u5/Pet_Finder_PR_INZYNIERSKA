import { imageRepository } from "../config/repositories";
import type { StoredImage } from "../repositories/image.repository";
import { IMAGES_FOLDER } from "../utils/storageFolders";
import { requireFound } from "../utils/validators/found.validators";
import { assertImageOwner, assertNotLastOfferImage, requireImageType } from "../utils/validators/image.validators";
import { deleteImage as deleteStoredImage, uploadImage } from "./storage.service";

export async function deleteOwnedImage(imageId: string, breedingId: string) {
  const image = requireFound(await imageRepository.findByIdWithOwner(imageId), "Zdjęcie nie istnieje");
  assertImageOwner(image, breedingId);
  if (image.offerId) {
    assertNotLastOfferImage(await imageRepository.countByOfferId(image.offerId));
  }
  await deleteStoredImage(image.storagePath);
  await imageRepository.delete(imageId);
}

export async function saveWithStoredImages<T>(
  files: Express.Multer.File[],
  save: (images: StoredImage[]) => Promise<T>,
  folder: string = IMAGES_FOLDER,
) {
  const checked = files.map((file) => ({ buffer: file.buffer, ...requireImageType(file) }));
  const stored: StoredImage[] = [];

  try {
    for (const { buffer, extension, mimeType } of checked) {
      stored.push(await uploadImage(buffer, extension, mimeType, folder));
    }
    return await save(stored);
  } catch (error) {
    await Promise.allSettled(stored.map((image) => deleteStoredImage(image.storagePath)));
    throw error;
  }
}
