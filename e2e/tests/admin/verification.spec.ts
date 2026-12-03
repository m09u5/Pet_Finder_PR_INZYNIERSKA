import { createBreeder, createUser } from "../../data/accounts";
import { database } from "../../data/database";
import { expect, test } from "../../fixtures/test";
import { AdminPage } from "../../pages/AdminPage";
import { BreedingPage } from "../../pages/BreedingPage";

async function findStatus(breedingId: string) {
  const breeding = await database.breeding.findUniqueOrThrow({ where: { id: breedingId } });
  return breeding.verificationStatus;
}

function createWaitingBreeding() {
  const frontOfTheQueue = new Date(Date.UTC(2000, 0, 1));
  return createBreeder({ verificationStatus: "PENDING", createdAt: frontOfTheQueue });
}

test.describe("breeding verification", () => {
  test("a verified breeding can start publishing", async ({ page, signIn, openSession }) => {
    const { user: breeder, breeding } = await createWaitingBreeding();
    const admin = await createUser({ role: "ADMIN" });
    const adminPage = new AdminPage(page);
    await signIn(admin);
    await adminPage.open();

    await adminPage.verify(breeding.name);
    await expect(adminPage.breedingName(breeding.name)).toBeHidden();
    expect(await findStatus(breeding.id)).toBe("VERIFIED");

    const breederPage = await openSession(breeder);
    const ownBreeding = new BreedingPage(breederPage);
    await ownBreeding.openOwn();
    await expect(ownBreeding.addOfferButton).toBeVisible();
  });

  test("a rejected breeding stays unable to publish", async ({ page, signIn, openSession }) => {
    const { user: breeder, breeding } = await createWaitingBreeding();
    const admin = await createUser({ role: "ADMIN" });
    const adminPage = new AdminPage(page);
    await signIn(admin);
    await adminPage.open();

    await adminPage.reject(breeding.name);
    await expect(adminPage.breedingName(breeding.name)).toBeHidden();
    expect(await findStatus(breeding.id)).toBe("REJECTED");

    const breederPage = await openSession(breeder);
    const ownBreeding = new BreedingPage(breederPage);
    await ownBreeding.openOwn();
    await expect(ownBreeding.heading(breeding.name)).toBeVisible();
    await expect(ownBreeding.addOfferButton).toHaveCount(0);
  });

  test("reaches the breedings that do not fit on the first page", async ({ page, signIn }) => {
    const admin = await createUser({ role: "ADMIN" });
    const endOfTheQueue = Date.UTC(2100, 0, 1) + Math.floor(Math.random() * 1_000_000_000);
    const waiting = await Promise.all(
      Array.from({ length: 21 }, (_, index) =>
        createBreeder({ verificationStatus: "PENDING", createdAt: new Date(endOfTheQueue + index) }),
      ),
    );
    const newest = waiting.at(-1)!.breeding;
    const adminPage = new AdminPage(page);
    await signIn(admin);

    await expect(async () => {
      await adminPage.open();
      await expect(adminPage.pageIndicator).toContainText("Strona 1 z", { timeout: 2000 });
      await expect(adminPage.breedingName(newest.name)).toBeHidden();
      await adminPage.findOnFollowingPages(newest.name);
      await expect(adminPage.breedingName(newest.name)).toBeVisible({ timeout: 2000 });
    }).toPass();
  });
});
