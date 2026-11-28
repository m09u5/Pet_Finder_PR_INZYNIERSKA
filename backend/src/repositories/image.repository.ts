import type { Image, Offer } from "@prisma/client";

export type ImageWithOwner = Image & {
  offer: Offer | null;
};

export interface StoredImage {
  url: string;
  storagePath: string;
}

export interface NewImage extends StoredImage {
  breedingId?: string;
  offerId?: string;
}

export interface ImageRepository {
  findByIdWithOwner(id: string): Promise<ImageWithOwner | null>;
  countByOfferId(offerId: string): Promise<number>;
  createMany(images: NewImage[]): Promise<Image[]>;
  delete(id: string): Promise<void>;
}
