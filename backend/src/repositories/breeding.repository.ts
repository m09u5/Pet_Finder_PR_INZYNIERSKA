import type { Breeding, Image, Offer, User } from "@prisma/client";
import type { AnimalSex, VerificationStatus } from "@pet-finder/shared";
import type { StoredImage } from "./image.repository";

export type BreedingWithOwner = Breeding & {
  owner: Pick<User, "id" | "email" | "firstName" | "lastName">;
};

export type BreedingPage = Breeding & {
  images: Image[];
  offers: (Offer & { images: Image[] })[];
};

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface BreedingListParams {
  status?: VerificationStatus;
  skip: number;
  take: number;
}

export interface BreedingSearchCriteria {
  keywords?: string;
  species?: string;
  breed?: string;
  sex?: AnimalSex;
  minPrice?: number;
  maxPrice?: number;
}

export interface BreedingDistance {
  breedingId: string;
  distanceKm: number;
}

export interface BreedingRepository {
  findById(id: string): Promise<Breeding | null>;
  findByOwnerId(ownerId: string): Promise<Breeding | null>;
  findWithoutCoordinates(): Promise<Breeding[]>;
  findPage(id: string, options: { includeInactiveOffers: boolean }): Promise<BreedingPage | null>;
  search(criteria: BreedingSearchCriteria): Promise<BreedingPage[]>;
  getDistances(breedingIds: string[], origin: Coordinates): Promise<BreedingDistance[]>;
  list(params: BreedingListParams): Promise<BreedingWithOwner[]>;
  count(status?: VerificationStatus): Promise<number>;
  updateVerificationStatus(id: string, status: VerificationStatus): Promise<BreedingWithOwner>;
  update(id: string, data: { description?: string }): Promise<Breeding>;
  updateLogo(id: string, logo: StoredImage | null): Promise<Breeding>;
  updateCoordinates(id: string, coordinates: Coordinates): Promise<Breeding>;
}
