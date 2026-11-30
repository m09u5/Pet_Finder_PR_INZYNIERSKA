import type { PublicImage, PublicOffer } from "@pet-finder/shared";

const PLACEHOLDER_ID = "placeholder";

const OFFERS_HEADINGS: { species: string[]; heading: string }[] = [
  { species: ["cat", "kot"], heading: "nasze kotki" },
  { species: ["dog", "pies"], heading: "nasze pieski" },
  { species: ["rabbit", "królik"], heading: "nasze króliczki" },
];

export function getOffersHeading(offers: PublicOffer[]) {
  const species = offers.at(0)?.species.toLowerCase() ?? "";
  return OFFERS_HEADINGS.find((entry) => entry.species.includes(species))?.heading ?? "nasze zwierzaki";
}

export function getMainGallery(breedingImages: PublicImage[], offers: PublicOffer[]) {
  const hasOwnImages = breedingImages.some((image) => image.id !== PLACEHOLDER_ID);
  const offerImages = offers.flatMap((offer) => offer.images).filter((image) => image.id !== PLACEHOLDER_ID);

  return hasOwnImages || offerImages.length === 0
    ? { images: breedingImages, isOwnGallery: true }
    : { images: offerImages, isOwnGallery: false };
}
