import type { BecomeBreederInput, UpdateProfileInput } from "@pet-finder/shared";
import { breedingRepository, reservationRepository, userRepository } from "../config/repositories";
import { createSessionTokens } from "../utils/sessionTokens";
import { requireFound } from "../utils/validators/found.validators";
import { assertDeletable, assertNoPendingReservations } from "../utils/validators/user.validators";
import { createBreedingWithLogo, listStoredFiles } from "./breeding.service";
import { deleteImage as deleteStoredImage } from "./storage.service";

export async function getUserById(id: string) {
  return requireFound(await userRepository.findById(id), "Użytkownik nie istnieje");
}

export function updateProfile(userId: string, input: UpdateProfileInput) {
  return userRepository.updateProfile(userId, { ...input, phone: input.phone || null });
}

export async function becomeBreeder(userId: string, input: BecomeBreederInput, logoFiles: Express.Multer.File[]) {
  assertNoPendingReservations(await reservationRepository.countPendingForUser(userId));

  const user = await createBreedingWithLogo(input, logoFiles, (breeding) =>
    userRepository.becomeBreeder(userId, breeding),
  );
  return { user, tokens: createSessionTokens(user) };
}

export async function deleteAccount(userId: string) {
  assertDeletable(await getUserById(userId));
  assertNoPendingReservations(await reservationRepository.countPendingForUser(userId));

  const breeding = await breedingRepository.findByOwnerId(userId);
  const storedFiles = breeding ? await listStoredFiles(breeding.id) : [];
  await userRepository.delete(userId);
  await Promise.allSettled(storedFiles.map(deleteStoredImage));
}
