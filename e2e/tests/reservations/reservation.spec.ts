import { createBreeder, createUser } from "../../data/accounts";
import { database } from "../../data/database";
import { createOffer } from "../../data/offers";
import { expect, test } from "../../fixtures/test";
import { OfferPage } from "../../pages/OfferPage";
import { ReservationPage } from "../../pages/ReservationPage";

function inDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("sv-SE");
}

async function createAnimalForSale() {
  const breeder = await createBreeder();
  const offer = await createOffer(breeder.breeding.id, { name: "Luna", price: 3500 });
  const customer = await createUser();
  return { breeder: breeder.user, offer, customer };
}

test.describe("reserving an animal", () => {
  test("goes from reservation through payment to the breeder's confirmation", async ({
    page,
    signIn,
    openSession,
  }) => {
    const { breeder, offer, customer } = await createAnimalForSale();
    const offerPage = new OfferPage(page);
    const reservationPage = new ReservationPage(page);
    await signIn(customer);
    await offerPage.open(offer.id);

    await offerPage.reserve();
    await expect(page).toHaveURL(/\/reservations\/[\w-]+$/);
    await expect(reservationPage.status("Nieopłacona")).toBeVisible();

    await reservationPage.pay(inDays(7));
    await expect(reservationPage.status("Czeka na zatwierdzenie")).toBeVisible();

    const breederPage = await openSession(breeder);
    await breederPage.goto("/breeder/reservations");
    await expect(breederPage.getByText(customer.email)).toBeVisible();
    await breederPage.getByRole("button", { name: "Zatwierdź" }).click();
    await expect(breederPage.getByText("Potwierdzona", { exact: true })).toBeVisible();

    await page.reload();
    await expect(reservationPage.status("Potwierdzona")).toBeVisible();
    expect((await database.offer.findUniqueOrThrow({ where: { id: offer.id } })).status).toBe("SOLD");
  });

  test("blocks the animal for other customers until it is cancelled", async ({ page, signIn, openSession }) => {
    const { offer, customer } = await createAnimalForSale();
    const rival = await createUser();
    const offerPage = new OfferPage(page);
    const reservationPage = new ReservationPage(page);
    await signIn(customer);
    await offerPage.open(offer.id);
    await offerPage.reserve();
    await expect(reservationPage.status("Nieopłacona")).toBeVisible();

    const rivalPage = await openSession(rival);
    const rivalOffer = new OfferPage(rivalPage);
    await rivalOffer.open(offer.id);
    await expect(rivalPage.getByText("Rezerwacja w toku")).toBeVisible();
    await expect(rivalOffer.reserveButton).toHaveCount(0);

    await reservationPage.cancel();
    await expect(reservationPage.status("Anulowana")).toBeVisible();

    await rivalPage.reload();
    await expect(rivalOffer.reserveButton).toBeVisible();
  });

  test("the breeder can reject a reservation", async ({ page, signIn, openSession }) => {
    const { breeder, offer, customer } = await createAnimalForSale();
    const offerPage = new OfferPage(page);
    const reservationPage = new ReservationPage(page);
    await signIn(customer);
    await offerPage.open(offer.id);
    await offerPage.reserve();
    await expect(reservationPage.status("Nieopłacona")).toBeVisible();

    const breederPage = await openSession(breeder);
    await breederPage.goto("/breeder/reservations");
    await breederPage.getByRole("button", { name: "Odrzuć" }).click();
    await expect(breederPage.getByText("Anulowana", { exact: true })).toBeVisible();

    await page.reload();
    await expect(reservationPage.status("Anulowana")).toBeVisible();
  });
});
