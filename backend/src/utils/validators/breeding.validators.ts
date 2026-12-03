import type { Breeding } from "@prisma/client";
import type { UserRole } from "@pet-finder/shared";
import type { Coordinates } from "../../repositories/breeding.repository";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "../AppError";

export function requireVerified(breeding: Breeding | null): Breeding {
  if (!breeding) {
    throw new ForbiddenError("Brak hodowli", "NOT_BREEDER");
  }
  if (breeding.verificationStatus !== "VERIFIED") {
    throw new ForbiddenError("Hodowla nie jest zweryfikowana", "BREEDER_NOT_VERIFIED");
  }
  return breeding;
}

export function requireSearchCenter(center: Coordinates | null): Coordinates {
  if (!center) {
    throw new BadRequestError("Nie udało się ustalić podanej lokalizacji", "LOCATION_NOT_FOUND");
  }
  return center;
}

export function assertBreedingVisible(
  breeding: Pick<Breeding, "ownerId" | "verificationStatus">,
  viewer: { id: string; role: UserRole } | undefined,
  message: string,
) {
  const isPublic = breeding.verificationStatus === "VERIFIED";
  if (!isPublic && viewer?.id !== breeding.ownerId && viewer?.role !== "ADMIN") {
    throw new NotFoundError(message);
  }
}

export function assertAcceptsCustomers(breeding: Pick<Breeding, "verificationStatus">) {
  if (breeding.verificationStatus !== "VERIFIED") {
    throw new ConflictError("Ta hodowla nie jest zweryfikowana", "BREEDING_UNAVAILABLE");
  }
}
