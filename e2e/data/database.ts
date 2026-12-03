import { rm } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { BACKEND_DIR, DATABASE_URL } from "../support/environment";

export const database = new PrismaClient({ datasourceUrl: DATABASE_URL });

async function removeUploadedFiles() {
  const images = await database.image.findMany({ select: { storagePath: true } });
  const breedings = await database.breeding.findMany({ select: { logoStoragePath: true } });
  const paths = [
    ...images.map((image) => image.storagePath),
    ...breedings.flatMap((breeding) => breeding.logoStoragePath ?? []),
  ];

  await Promise.all(paths.map((file) => rm(path.join(BACKEND_DIR, "uploads", file), { force: true })));
}

export async function eraseDatabase() {
  await removeUploadedFiles();
  await database.user.deleteMany();
}
