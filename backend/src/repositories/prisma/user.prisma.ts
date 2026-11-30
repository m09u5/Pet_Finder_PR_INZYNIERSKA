import { prisma } from "../../config/prisma";
import type { NewBreeding, NewUser, UserProfile, UserRepository } from "../user.repository";

function toBreedingData(breeding: NewBreeding) {
  return {
    id: breeding.id,
    name: breeding.name,
    description: breeding.description,
    street: breeding.street,
    city: breeding.city,
    postalCode: breeding.postalCode,
    logoUrl: breeding.logo?.url,
    logoStoragePath: breeding.logo?.storagePath,
  };
}

export class PrismaUserRepository implements UserRepository {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }

  create({ breeding, ...user }: NewUser) {
    return prisma.user.create({
      data: {
        email: user.email,
        passwordHash: user.passwordHash,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        ...(breeding && { breeding: { create: toBreedingData(breeding) } }),
      },
    });
  }

  updateProfile(id: string, profile: UserProfile) {
    return prisma.user.update({ where: { id }, data: profile });
  }

  becomeBreeder(id: string, breeding: NewBreeding) {
    return prisma.user.update({
      where: { id },
      data: { role: "BREEDER", breeding: { create: toBreedingData(breeding) } },
    });
  }

  async delete(id: string) {
    await prisma.user.delete({ where: { id } });
  }
}
