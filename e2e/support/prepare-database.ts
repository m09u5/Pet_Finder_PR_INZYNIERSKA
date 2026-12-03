import { execFileSync } from "node:child_process";
import { database, eraseDatabase } from "../data/database";
import { BACKEND_DIR, DATABASE_URL } from "./environment";

execFileSync("bunx", ["prisma", "migrate", "deploy", "--schema=../database/prisma/schema.prisma"], {
  cwd: BACKEND_DIR,
  env: { ...process.env, DATABASE_URL },
  stdio: "inherit",
});

await eraseDatabase();
await database.$disconnect();
