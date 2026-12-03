import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";

export const ROOT_DIR = path.resolve(import.meta.dirname, "../..");
export const BACKEND_DIR = path.join(ROOT_DIR, "backend");
export const FRONTEND_DIR = path.join(ROOT_DIR, "frontend");

const API_PORT = 4100;
const WEB_PORT = 3100;

export const API_URL = `http://localhost:${API_PORT}`;
export const WEB_URL = `http://localhost:${WEB_PORT}`;

function readDevelopmentDatabaseUrl() {
  const envFile = path.join(BACKEND_DIR, ".env");
  const configured = existsSync(envFile) ? parseEnv(readFileSync(envFile, "utf8")).DATABASE_URL : undefined;
  return configured ?? "postgresql://postgres:postgres@localhost:5432/pet_finder?schema=public";
}

function toTestDatabaseUrl(url: string) {
  const testUrl = new URL(url);
  testUrl.pathname = `${testUrl.pathname}_e2e`;
  return testUrl.toString();
}

export const DATABASE_URL = process.env.E2E_DATABASE_URL ?? toTestDatabaseUrl(readDevelopmentDatabaseUrl());

if (!new URL(DATABASE_URL).pathname.endsWith("_e2e")) {
  throw new Error("The E2E database name must end with _e2e, because its content is erased on every run");
}

export const apiEnvironment = {
  NODE_ENV: "test",
  PORT: String(API_PORT),
  DATABASE_URL,
  FRONTEND_URL: WEB_URL,
  BACKEND_URL: API_URL,
  JWT_ACCESS_SECRET: "e2e-access-secret-used-only-by-the-test-stack",
  JWT_REFRESH_SECRET: "e2e-refresh-secret-used-only-by-the-test-stack",
  JWT_ACCESS_EXPIRES_IN: "15m",
  JWT_REFRESH_EXPIRES_IN: "7d",
  AUTH_RATE_LIMIT: "10000",
  RESEND_API_KEY: "",
  GCS_PROJECT_ID: "",
  GCS_BUCKET_NAME: "",
  GCS_KEY_FILE: "",
};

export const webEnvironment = {
  NEXT_PUBLIC_API_URL: API_URL,
  NEXT_PUBLIC_WS_URL: `ws://localhost:${API_PORT}`,
  NEXT_DIST_DIR: ".next-e2e",
  NEXT_TSCONFIG_PATH: "tsconfig.e2e.json",
  E2E_ALLOW_LOCAL_IMAGES: "true",
};
