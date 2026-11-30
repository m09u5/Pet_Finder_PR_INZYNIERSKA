import type { VerificationStatus } from "./enums";
import type { PublicImage, PublicOffer } from "./offer.types";

export interface PublicBreeding {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  verificationStatus: VerificationStatus;
  street: string;
  city: string;
  postalCode: string;
  logoUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
}

export interface PublicBreedingPage extends PublicBreeding {
  images: PublicImage[];
  offers: PublicOffer[];
}

export interface PublicBreedingSearchResult extends PublicBreeding {
  coverImage: PublicImage;
  minPrice: number;
  maxPrice: number;
  availableOffers: number;
  distanceKm: number | null;
}

export interface BreedingWithOwner extends PublicBreeding {
  owner: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}
