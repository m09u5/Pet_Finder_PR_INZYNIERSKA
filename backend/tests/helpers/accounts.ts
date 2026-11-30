import type { VerificationStatus } from "@pet-finder/shared";
import request from "supertest";
import { createApp } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { hashPassword } from "../../src/utils/password";
import { removeUploadedFiles } from "./files";

export const app = createApp();
export const PASSWORD = "correct-horse-battery-staple";

const createdEmails: string[] = [];

export function uniqueEmail(label: string) {
  const email = `test-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  createdEmails.push(email);
  return email;
}

export async function loginAgent(email: string) {
  const agent = request.agent(app);
  await agent.post("/api/auth/login").send({ email, password: PASSWORD });
  return agent;
}

async function createUser(label: string, role: "CUSTOMER" | "BREEDER" | "ADMIN") {
  return prisma.user.create({
    data: {
      email: uniqueEmail(label),
      passwordHash: await hashPassword(PASSWORD),
      firstName: "Test",
      lastName: label,
      role,
      emailVerified: true,
    },
  });
}

export async function createCustomer(label: string) {
  const user = await createUser(label, "CUSTOMER");
  return { user, email: user.email, agent: await loginAgent(user.email) };
}

export async function createAdmin(label: string) {
  const user = await createUser(label, "ADMIN");
  return { user, email: user.email, agent: await loginAgent(user.email) };
}

export async function createBreeding(label: string, verificationStatus: VerificationStatus = "VERIFIED") {
  const user = await createUser(label, "BREEDER");
  const breeding = await prisma.breeding.create({
    data: {
      ownerId: user.id,
      name: `Hodowla ${label}`,
      verificationStatus,
      street: "ul. Testowa 1",
      city: "Warszawa",
      postalCode: "00-001",
    },
  });
  return { user, email: user.email, breeding };
}

export async function createBreeder(label: string, verificationStatus: VerificationStatus = "VERIFIED") {
  const created = await createBreeding(label, verificationStatus);
  return { ...created, agent: await loginAgent(created.email) };
}

export async function cleanUp() {
  await removeUploadedFiles(createdEmails);
  await prisma.user.deleteMany({ where: { email: { in: createdEmails } } });
  await prisma.$disconnect();
}
