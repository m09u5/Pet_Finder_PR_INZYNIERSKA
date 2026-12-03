import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { UserRole, VerificationStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { database } from "./database";

export const PASSWORD = "e2e-test-password";

const passwordHash = bcrypt.hashSync(PASSWORD, 4);

export function uniqueSuffix() {
  return randomUUID().slice(0, 8);
}

export function uniqueEmail(label: string) {
  return `e2e-${label}-${uniqueSuffix()}@example.com`;
}

export async function createUser({
  role = "CUSTOMER",
  emailVerified = true,
  firstName = "Anna",
  lastName = `Testowa ${uniqueSuffix()}`,
}: { role?: UserRole; emailVerified?: boolean; firstName?: string; lastName?: string } = {}) {
  return database.user.create({
    data: { email: uniqueEmail(role.toLowerCase()), passwordHash, firstName, lastName, role, emailVerified },
  });
}

export async function createBreeder({
  verificationStatus = "VERIFIED",
  name = `Hodowla ${uniqueSuffix()}`,
  latitude = 51.1079,
  longitude = 17.0385,
  createdAt,
}: {
  verificationStatus?: VerificationStatus;
  name?: string;
  latitude?: number;
  longitude?: number;
  createdAt?: Date;
} = {}) {
  const user = await createUser({ role: "BREEDER", firstName: "Jan" });
  const breeding = await database.breeding.create({
    data: {
      ownerId: user.id,
      name,
      verificationStatus,
      street: "ul. Testowa 1",
      city: "Wrocław",
      postalCode: "50-001",
      latitude,
      longitude,
      createdAt,
    },
  });
  return { user, breeding };
}

export async function createVerificationToken(userId: string) {
  const token = randomBytes(32).toString("hex");
  await database.emailVerificationToken.create({
    data: {
      userId,
      tokenHash: createHash("sha256").update(token).digest("hex"),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });
  return token;
}
