import type { Breeding, Image, Offer } from "@prisma/client";
import type { AnimalSex, OfferStatus } from "@pet-finder/shared";
import type { StoredImage } from "./image.repository";

export type OfferDetails = Offer & {
  images: Image[];
  breeding: Breeding;
};

export interface OfferFields {
  name: string;
  species: string;
  breed: string;
  sex: AnimalSex;
  birthDate: Date;
  description?: string;
  motherName?: string;
  fatherName?: string;
  price: number;
}

export interface NewOffer {
  breedingId: string;
  offer: OfferFields;
  images: StoredImage[];
}

export interface OfferRepository {
  findById(id: string): Promise<OfferDetails | null>;
  findFirstOfBreeding(breedingId: string): Promise<Offer | null>;
  create(offer: NewOffer): Promise<Offer>;
  update(id: string, patch: Partial<OfferFields>): Promise<Offer>;
  updateStatus(id: string, status: OfferStatus): Promise<Offer>;
}
