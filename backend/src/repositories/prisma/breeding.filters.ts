import type { Prisma } from "@prisma/client";
import { getSpeciesAliases } from "../../utils/speciesKeywords";
import type { BreedingSearchCriteria } from "../breeding.repository";

function speciesConditions(term: string): Prisma.OfferWhereInput[] {
  return [
    { species: { contains: term, mode: "insensitive" } },
    ...getSpeciesAliases(term).map((alias) => ({ species: { equals: alias, mode: "insensitive" as const } })),
  ];
}

function keywordCondition(term: string): Prisma.BreedingWhereInput {
  return {
    OR: [
      { name: { contains: term, mode: "insensitive" } },
      { offers: { some: { OR: [...speciesConditions(term), { breed: { contains: term, mode: "insensitive" } }] } } },
    ],
  };
}

export function buildBreedingWhere(criteria: BreedingSearchCriteria): Prisma.BreedingWhereInput {
  const { keywords, species, breed, sex, minPrice, maxPrice } = criteria;

  const offerFilters: Prisma.OfferWhereInput = {
    status: "AVAILABLE",
    ...(sex && { sex }),
    ...(species && { OR: speciesConditions(species) }),
    ...(breed && { breed: { contains: breed, mode: "insensitive" } }),
    ...((minPrice !== undefined || maxPrice !== undefined) && {
      price: {
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice }),
      },
    }),
  };

  return {
    verificationStatus: "VERIFIED",
    offers: { some: offerFilters },
    ...(keywords && { AND: keywords.split(/\s+/).map(keywordCondition) }),
  };
}
