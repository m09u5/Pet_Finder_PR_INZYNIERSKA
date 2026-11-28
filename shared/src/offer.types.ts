import type { AnimalSex, OfferStatus } from "./enums";
import type { PublicBreeding } from "./breeding.types";

export interface PublicImage {
  id: string;
  url: string;
}

export interface PublicOffer {
  id: string;
  breedingId: string;
  name: string;
  species: string;
  breed: string;
  sex: AnimalSex;
  birthDate: string;
  description: string | null;
  motherName: string | null;
  fatherName: string | null;
  price: number;
  status: OfferStatus;
  images: PublicImage[];
  createdAt: string;
}

export interface PublicOfferDetails extends PublicOffer {
  breeding: PublicBreeding;
}
