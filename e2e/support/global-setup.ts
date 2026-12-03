import { existsSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { database, eraseDatabase } from "../data/database";
import { FRONTEND_DIR } from "./environment";

const NEXT_TYPES_FILE = path.join(FRONTEND_DIR, "next-env.d.ts");

async function restoreNextTypes() {
  if (!existsSync(NEXT_TYPES_FILE)) return;
  const content = await readFile(NEXT_TYPES_FILE, "utf8");
  if (!content.includes(".next-e2e/")) return;

  if (existsSync(path.join(FRONTEND_DIR, ".next/dev/types"))) {
    await writeFile(NEXT_TYPES_FILE, content.replaceAll(".next-e2e/", ".next/dev/"));
  } else {
    await rm(NEXT_TYPES_FILE);
  }
}

export default function globalSetup() {
  return async () => {
    await eraseDatabase();
    await database.$disconnect();
    await restoreNextTypes();
  };
}
