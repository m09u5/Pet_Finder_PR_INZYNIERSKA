import { existsSync } from "node:fs";
import path from "node:path";
import { prisma } from "../../src/config/prisma";
import { deleteImage } from "../../src/services/storage.service";

export const JPEG_BYTES = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
export const NOT_AN_IMAGE = Buffer.from("this is definitely not an image file");

export function isStored(storagePath: string) {
  return existsSync(path.join(process.cwd(), "uploads", storagePath));
}

export async function removeUploadedFiles(emails: string[]) {
  const ownedByTest = { owner: { email: { in: emails } } };
  const images = await prisma.image.findMany({
    where: { OR: [{ breeding: ownedByTest }, { offer: { breeding: ownedByTest } }] },
  });
  const breedings = await prisma.breeding.findMany({ where: ownedByTest });
  const logoPaths = breedings.flatMap((breeding) => breeding.logoStoragePath ?? []);

  await Promise.all([...images.map((image) => image.storagePath), ...logoPaths].map(deleteImage));
}
