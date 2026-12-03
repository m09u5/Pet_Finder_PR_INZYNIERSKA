import crypto from "node:crypto";
import type { Breeding } from "@prisma/client";
import type {
  ListBreedingsForAdminQuery,
  SearchBreedingsQuery,
  UpdateBreedingInput,
  UpdateVerificationStatusInput,
} from "@pet-finder/shared";
import { breedingRepository, imageRepository } from "../config/repositories";
import type { NewBreeding } from "../repositories/user.repository";
import { sortSearchResults, toSearchResult } from "../utils/breedingSearch";
import { breedingLogoFolder } from "../utils/storageFolders";
import { assertBreedingVisible, requireSearchCenter } from "../utils/validators/breeding.validators";
import { requireFound } from "../utils/validators/found.validators";
import { assertHasFiles } from "../utils/validators/image.validators";
import { geocodeAddress, geocodeQuery } from "./geocoding.service";
import { saveWithStoredImages } from "./image.service";
import { deleteImage as deleteStoredImage } from "./storage.service";

export async function searchBreedings(query: SearchBreedingsQuery) {
  const breedings = await breedingRepository.search({
    keywords: query.q,
    species: query.species,
    breed: query.breed,
    sex: query.sex,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
  });

  let distanceById: Map<string, number> | null = null;
  if (query.radiusKm !== undefined) {
    const center = requireSearchCenter(
      query.lat !== undefined && query.lng !== undefined
        ? { latitude: query.lat, longitude: query.lng }
        : query.locationText
          ? await geocodeQuery(query.locationText)
          : null,
    );

    const distances = await breedingRepository.getDistances(
      breedings.map((breeding) => breeding.id),
      center,
    );
    distanceById = new Map(distances.map((entry) => [entry.breedingId, entry.distanceKm]));
  }

  const radiusKm = query.radiusKm;
  const withinRadius =
    radiusKm === undefined
      ? breedings
      : breedings.filter((breeding) => {
          const distance = distanceById!.get(breeding.id);
          return distance !== undefined && distance <= radiusKm;
        });

  const sorted = sortSearchResults(
    withinRadius.map((breeding) => toSearchResult(breeding, distanceById?.get(breeding.id) ?? null)),
    query.sort,
  );
  const start = (query.page - 1) * query.limit;

  return {
    items: sorted.slice(start, start + query.limit).map((entry) => entry.result),
    total: sorted.length,
    page: query.page,
    limit: query.limit,
  };
}

export async function getBreedingPage(breedingId: string, options = { includeInactiveOffers: false }) {
  return requireFound(await breedingRepository.findPage(breedingId, options), "Hodowla nie istnieje");
}

export async function getVisibleBreedingPage(breedingId: string, viewer: Express.Request["user"]) {
  const breeding = await getBreedingPage(breedingId);
  assertBreedingVisible(breeding, viewer, "Hodowla nie istnieje");
  return breeding;
}

export async function listBreedingsForAdmin(query: ListBreedingsForAdminQuery) {
  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    breedingRepository.list({ status: query.status, skip, take: query.limit }),
    breedingRepository.count(query.status),
  ]);
  return { items, total, page: query.page, limit: query.limit };
}

export async function setVerificationStatus(breedingId: string, input: UpdateVerificationStatusInput) {
  requireFound(await breedingRepository.findById(breedingId), "Hodowla nie istnieje");
  return breedingRepository.updateVerificationStatus(breedingId, input.status);
}

export function updateBreeding(breedingId: string, input: UpdateBreedingInput) {
  return breedingRepository.update(breedingId, input);
}

export async function createBreedingWithLogo<T>(
  details: Omit<NewBreeding, "id" | "logo">,
  logoFiles: Express.Multer.File[],
  persist: (breeding: NewBreeding) => Promise<T>,
) {
  const id = crypto.randomUUID();
  const result = await saveWithStoredImages(
    logoFiles,
    ([logo]) => persist({ ...details, id, logo }),
    breedingLogoFolder(id),
  );

  const coordinates = await geocodeAddress(details.street, details.city, details.postalCode);
  if (coordinates) {
    await breedingRepository.updateCoordinates(id, coordinates);
  }
  return result;
}

export async function geocodeMissingBreedings() {
  const results = [];
  for (const breeding of await breedingRepository.findWithoutCoordinates()) {
    const coordinates = await geocodeAddress(breeding.street, breeding.city, breeding.postalCode);
    if (coordinates) {
      await breedingRepository.updateCoordinates(breeding.id, coordinates);
    }
    results.push({ name: breeding.name, coordinates });
  }
  return results;
}

export async function listStoredFiles(breedingId: string) {
  const breeding = requireFound(
    await breedingRepository.findPage(breedingId, { includeInactiveOffers: true }),
    "Hodowla nie istnieje",
  );
  const images = [...breeding.images, ...breeding.offers.flatMap((offer) => offer.images)];
  return [...images.map((image) => image.storagePath), ...(breeding.logoStoragePath ? [breeding.logoStoragePath] : [])];
}

export function addGalleryImages(breedingId: string, files: Express.Multer.File[]) {
  assertHasFiles(files);
  return saveWithStoredImages(files, (images) =>
    imageRepository.createMany(images.map((image) => ({ breedingId, ...image }))),
  );
}

export async function replaceLogo(breeding: Breeding, files: Express.Multer.File[]) {
  assertHasFiles(files);
  const updated = await saveWithStoredImages(
    files,
    ([logo]) => breedingRepository.updateLogo(breeding.id, logo),
    breedingLogoFolder(breeding.id),
  );
  await removeStoredLogo(breeding);
  return updated;
}

export async function removeLogo(breeding: Breeding) {
  const updated = await breedingRepository.updateLogo(breeding.id, null);
  await removeStoredLogo(breeding);
  return updated;
}

async function removeStoredLogo(breeding: Breeding) {
  if (breeding.logoStoragePath) {
    await deleteStoredImage(breeding.logoStoragePath);
  }
}
