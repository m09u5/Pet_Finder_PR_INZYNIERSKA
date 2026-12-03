import { expect, test as base, type BrowserContext, type Page } from "@playwright/test";
import { PASSWORD } from "../data/accounts";
import { database } from "../data/database";
import { PNG_BYTES } from "../data/files";
import { API_URL } from "../support/environment";

interface Account {
  email: string;
}

interface Fixtures {
  signIn: (account: Account) => Promise<void>;
  openSession: (account: Account) => Promise<Page>;
}

interface WorkerFixtures {
  databaseConnection: void;
}

async function stubExternalServices(context: BrowserContext) {
  await context.route("https://tile.openstreetmap.org/**", (route) =>
    route.fulfill({ contentType: "image/png", body: PNG_BYTES }),
  );
}

async function signInThroughApi(page: Page, account: Account) {
  const response = await page.request.post(`${API_URL}/api/auth/login`, {
    data: { email: account.email, password: PASSWORD },
  });
  expect(response.ok(), `sign in as ${account.email}`).toBe(true);
}

export const test = base.extend<Fixtures, WorkerFixtures>({
  databaseConnection: [
    async ({}, use) => {
      await use();
      await database.$disconnect();
    },
    { scope: "worker", auto: true },
  ],
  context: async ({ context }, use) => {
    await stubExternalServices(context);
    await use(context);
  },
  signIn: async ({ page }, use) => {
    await use((account) => signInThroughApi(page, account));
  },
  openSession: async ({ browser, contextOptions }, use) => {
    const contexts: BrowserContext[] = [];

    await use(async (account) => {
      const context = await browser.newContext(contextOptions);
      contexts.push(context);
      await stubExternalServices(context);
      const page = await context.newPage();
      await signInThroughApi(page, account);
      return page;
    });

    await Promise.all(contexts.map((context) => context.close()));
  },
});

export { expect };
