import type { Breeding } from "@prisma/client";
import type { Coordinates } from "../../repositories/breeding.repository";
import { BadRequestError, ForbiddenError } from "../AppError";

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
