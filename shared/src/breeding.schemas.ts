import { z } from "zod";
import { AnimalSex, VerificationStatus } from "./enums";

export const listBreedingsForAdminQuerySchema = z.object({
  status: z.nativeEnum(VerificationStatus).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type ListBreedingsForAdminQuery = z.infer<typeof listBreedingsForAdminQuerySchema>;

export const updateVerificationStatusSchema = z.object({
  status: z.enum([VerificationStatus.VERIFIED, VerificationStatus.REJECTED]),
});
export type UpdateVerificationStatusInput = z.infer<typeof updateVerificationStatusSchema>;

export const updateBreedingSchema = z.object({
  description: z.string().trim().max(2000).optional(),
});
export type UpdateBreedingInput = z.infer<typeof updateBreedingSchema>;

export const BreedingSort = {
  NEWEST: "newest",
  PRICE_ASC: "price_asc",
  PRICE_DESC: "price_desc",
  DISTANCE: "distance",
} as const;
export type BreedingSort = (typeof BreedingSort)[keyof typeof BreedingSort];

export const searchBreedingsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    q: z.string().trim().min(1).max(200).optional(),
    species: z.string().trim().min(1).max(50).optional(),
    breed: z.string().trim().min(1).max(100).optional(),
    sex: z.nativeEnum(AnimalSex).optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().positive().optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    locationText: z.string().trim().min(1).max(200).optional(),
    radiusKm: z.coerce.number().positive().max(500).optional(),
    sort: z.nativeEnum(BreedingSort).default(BreedingSort.NEWEST),
  })
  .refine((data) => data.minPrice === undefined || data.maxPrice === undefined || data.minPrice <= data.maxPrice, {
    message: "Minimalna cena nie może być większa niż maksymalna",
    path: ["minPrice"],
  })
  .refine((data) => !data.radiusKm || (data.lat !== undefined && data.lng !== undefined) || data.locationText, {
    message: "Filtr odległości wymaga lokalizacji (współrzędnych albo nazwy miejsca)",
    path: ["radiusKm"],
  })
  .refine((data) => data.sort !== BreedingSort.DISTANCE || data.radiusKm !== undefined, {
    message: "Sortowanie po odległości wymaga podania promienia wyszukiwania",
    path: ["sort"],
  });
export type SearchBreedingsQuery = z.infer<typeof searchBreedingsQuerySchema>;
