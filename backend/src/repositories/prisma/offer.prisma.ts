import type { OfferStatus } from "@pet-finder/shared";
import { prisma } from "../../config/prisma";
import type { NewOffer, OfferFields, OfferRepository } from "../offer.repository";

export class PrismaOfferRepository implements OfferRepository {
  findById(id: string) {
    return prisma.offer.findUnique({
      where: { id },
      include: { images: { orderBy: { createdAt: "asc" } }, breeding: true },
    });
  }

  findFirstOfBreeding(breedingId: string) {
    return prisma.offer.findFirst({ where: { breedingId }, orderBy: { createdAt: "asc" } });
  }

  create({ breedingId, offer, images }: NewOffer) {
    return prisma.offer.create({
      data: {
        breeding: { connect: { id: breedingId } },
        name: offer.name,
        species: offer.species,
        breed: offer.breed,
        sex: offer.sex,
        birthDate: offer.birthDate,
        description: offer.description,
        motherName: offer.motherName,
        fatherName: offer.fatherName,
        price: offer.price,
        images: { create: images },
      },
    });
  }

  update(id: string, patch: Partial<OfferFields>) {
    return prisma.offer.update({ where: { id }, data: patch });
  }

  updateStatus(id: string, status: OfferStatus) {
    return prisma.offer.update({ where: { id }, data: { status } });
  }
}
