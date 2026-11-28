import type { Image } from "@prisma/client";
import type { PublicImage } from "@pet-finder/shared";

export const PLACEHOLDER_IMAGE: PublicImage = { id: "placeholder", url: "/placeholder-pet.jpeg" };

export function toPublicImage(image: Pick<Image, "id" | "url">): PublicImage {
  return { id: image.id, url: image.url };
}

export function toPublicImages(images: Image[]): PublicImage[] {
  return images.length > 0 ? images.map(toPublicImage) : [PLACEHOLDER_IMAGE];
}
