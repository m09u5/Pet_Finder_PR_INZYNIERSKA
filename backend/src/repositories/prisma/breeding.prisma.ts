import { Prisma } from "@prisma/client";
import type { VerificationStatus } from "@pet-finder/shared";
import { prisma } from "../../config/prisma";
import type {
  BreedingListParams,
  BreedingRepository,
  BreedingSearchCriteria,
  Coordinates,
} from "../breeding.repository";
import type { StoredImage } from "../image.repository";
import { buildBreedingWhere } from "./breeding.filters";

const ownerSelect = { id: true, email: true, firstName: true, lastName: true } as const;

function pageInclude(includeInactiveOffers: boolean) {
  return {
    images: { orderBy: { createdAt: "asc" } },
    offers: {
      where: includeInactiveOffers ? undefined : { status: { not: "INACTIVE" } },
      include: { images: { orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "asc" },
    },
  } satisfies Prisma.BreedingInclude;
}

export class PrismaBreedingRepository implements BreedingRepository {
  findById(id: string) {
    return prisma.breeding.findUnique({ where: { id } });
  }

  findByOwnerId(ownerId: string) {
    return prisma.breeding.findUnique({ where: { ownerId } });
  }

  findWithoutCoordinates() {
    return prisma.breeding.findMany({ where: { OR: [{ latitude: null }, { longitude: null }] } });
  }

  findPage(id: string, { includeInactiveOffers }: { includeInactiveOffers: boolean }) {
    return prisma.breeding.findUnique({ where: { id }, include: pageInclude(includeInactiveOffers) });
  }

  search(criteria: BreedingSearchCriteria) {
    return prisma.breeding.findMany({
      where: buildBreedingWhere(criteria),
      include: pageInclude(false),
    });
  }

  async getDistances(breedingIds: string[], origin: Coordinates) {
    if (breedingIds.length === 0) return [];
    return prisma.$queryRaw<Array<{ breedingId: string; distanceKm: number }>>`
      SELECT id AS "breedingId",
        (6371 * acos(
          LEAST(1, GREATEST(-1,
            cos(radians(${origin.latitude})) * cos(radians(latitude)) * cos(radians(longitude) - radians(${origin.longitude}))
            + sin(radians(${origin.latitude})) * sin(radians(latitude))
          ))
        )) AS "distanceKm"
      FROM breedings
      WHERE id IN (${Prisma.join(breedingIds)})
        AND latitude IS NOT NULL AND longitude IS NOT NULL
    `;
  }

  list(params: BreedingListParams) {
    return prisma.breeding.findMany({
      where: params.status ? { verificationStatus: params.status } : undefined,
      include: { owner: { select: ownerSelect } },
      orderBy: { createdAt: "asc" },
      skip: params.skip,
      take: params.take,
    });
  }

  count(status?: VerificationStatus) {
    return prisma.breeding.count({ where: status ? { verificationStatus: status } : undefined });
  }

  updateVerificationStatus(id: string, status: VerificationStatus) {
    return prisma.breeding.update({
      where: { id },
      data: { verificationStatus: status },
      include: { owner: { select: ownerSelect } },
    });
  }

  update(id: string, data: { description?: string }) {
    return prisma.breeding.update({ where: { id }, data });
  }

  updateLogo(id: string, logo: StoredImage | null) {
    return prisma.breeding.update({
      where: { id },
      data: { logoUrl: logo?.url ?? null, logoStoragePath: logo?.storagePath ?? null },
    });
  }

  updateCoordinates(id: string, coordinates: Coordinates) {
    return prisma.breeding.update({ where: { id }, data: coordinates });
  }
}
