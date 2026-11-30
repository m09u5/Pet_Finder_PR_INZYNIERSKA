import { prisma } from "../../config/prisma";
import type { ImageRepository, NewImage } from "../image.repository";

export class PrismaImageRepository implements ImageRepository {
  findByIdWithOwner(id: string) {
    return prisma.image.findUnique({ where: { id }, include: { offer: true } });
  }

  countByOfferId(offerId: string) {
    return prisma.image.count({ where: { offerId } });
  }

  createMany(images: NewImage[]) {
    return prisma.$transaction(images.map((image) => prisma.image.create({ data: image })));
  }

  async delete(id: string) {
    await prisma.image.delete({ where: { id } });
  }
}
