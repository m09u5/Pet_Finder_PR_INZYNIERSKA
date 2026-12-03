import { defineConfig, devices } from "@playwright/test";
import { API_URL, apiEnvironment, WEB_URL, webEnvironment } from "./support/environment";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 4,
  reporter: [["list"], ["html", { open: "never" }]],
  globalSetup: "./support/global-setup.ts",
  expect: { timeout: 10_000 },
  use: {
    baseURL: WEB_URL,
    locale: "pl-PL",
    timezoneId: "Europe/Warsaw",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      name: "api",
      command: "bun run support/prepare-database.ts && cd ../backend && bun run src/server.ts",
      url: `${API_URL}/api/health`,
      env: apiEnvironment,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      name: "web",
      command: "cd ../frontend && bun run build && bun run start --port 3100",
      url: WEB_URL,
      env: webEnvironment,
      reuseExistingServer: false,
      timeout: 240_000,
    },
  ],
});
