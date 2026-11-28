import { prisma } from "../../config/prisma";
import type { NewUser, UserRepository } from "../user.repository";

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
        ...(breeding && {
          breeding: {
            create: {
              id: breeding.id,
              name: breeding.name,
              description: breeding.description,
              street: breeding.street,
              city: breeding.city,
              postalCode: breeding.postalCode,
              logoUrl: breeding.logo?.url,
              logoStoragePath: breeding.logo?.storagePath,
            },
          },
        }),
      },
    });
  }
}
