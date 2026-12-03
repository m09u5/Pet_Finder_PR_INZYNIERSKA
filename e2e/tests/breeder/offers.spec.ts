import { createBreeder, uniqueSuffix } from "../../data/accounts";
import { database } from "../../data/database";
import { pngUpload } from "../../data/files";
import { createOffer } from "../../data/offers";
import { expect, test } from "../../fixtures/test";
import { BreedingPage } from "../../pages/BreedingPage";
import { OfferForm } from "../../pages/OfferForm";
import { OfferPage } from "../../pages/OfferPage";

test.describe("managing the breeding", () => {
  test("a breeder publishes an offer with a photo that everyone can see", async ({ page, signIn, openSession }) => {
    const { user, breeding } = await createBreeder();
    const visitor = await createBreeder();
    const breedingPage = new BreedingPage(page);
    const form = new OfferForm(page);
    await signIn(user);
    await breedingPage.openOwn();

    await breedingPage.addOfferButton.click();
    await form.fill({ name: "Mruczek", breed: "Ragdoll", price: 2800 });
    await form.submit("Dodaj ofertę");
    await expect(page.getByText("Dodaj co najmniej jedno zdjęcie zwierzęcia")).toBeVisible();

    await form.addPhoto(pngUpload("mruczek.png"));
    await form.submit("Dodaj ofertę");

    await expect(breedingPage.offer("Mruczek")).toContainText("2800 zł");
    const photo = breedingPage.offer("Mruczek").getByRole("img", { name: "Mruczek" });
    await expect
      .poll(() => photo.evaluate((image: HTMLImageElement) => image.decode().then(() => true, () => false)))
      .toBe(true);

    const visitorPage = await openSession(visitor.user);
    await new BreedingPage(visitorPage).open(breeding.id);
    await expect(new BreedingPage(visitorPage).offer("Mruczek")).toBeVisible();
    await expect(visitorPage.getByRole("button", { name: /Edytuj/ })).toHaveCount(0);
  });

  test("a breeder edits an offer in place", async ({ page, signIn }) => {
    const { user, breeding } = await createBreeder();
    const offer = await createOffer(breeding.id, { name: "Luna" });
    const offerPage = new OfferPage(page);
    const form = new OfferForm(page);
    await signIn(user);
    await offerPage.open(offer.id);

    await page.getByRole("button", { name: "Edytuj: Luna" }).click();
    await form.name.fill("Bella");
    await form.price.fill("4100");
    await form.submit("Zapisz zmiany");

    await expect(offerPage.heading("Bella")).toBeVisible();
    await page.reload();
    await expect(offerPage.heading("Bella")).toBeVisible();
    await expect(page.getByText("4100 zł")).toBeVisible();
  });

  test("a breeder describes the breeding", async ({ page, signIn }) => {
    const { user } = await createBreeder();
    const description = `Domowa hodowla ${uniqueSuffix()}`;
    const breedingPage = new BreedingPage(page);
    await signIn(user);
    await breedingPage.openOwn();

    await breedingPage.changeDescription(description);

    await expect(page.getByText(description)).toBeVisible();
    await page.reload();
    await expect(page.getByText(description)).toBeVisible();
  });

  test("an unverified breeding cannot publish offers", async ({ page, signIn }) => {
    const { user, breeding } = await createBreeder({ verificationStatus: "PENDING" });
    const breedingPage = new BreedingPage(page);
    await signIn(user);

    await breedingPage.openOwn();

    await expect(page.getByText("Zdjęcia i oferty dodasz po zweryfikowaniu hodowli.")).toBeVisible();
    await expect(breedingPage.addOfferButton).toHaveCount(0);
    expect(await database.offer.count({ where: { breedingId: breeding.id } })).toBe(0);
  });
});
