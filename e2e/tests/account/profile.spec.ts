import { createBreeder, createUser, PASSWORD, uniqueSuffix } from "../../data/accounts";
import { database } from "../../data/database";
import { createOffer } from "../../data/offers";
import { expect, test } from "../../fixtures/test";
import { LoginPage } from "../../pages/LoginPage";
import { NavigationBar } from "../../pages/NavigationBar";
import { ProfilePage } from "../../pages/ProfilePage";

test.describe("account", () => {
  test("a user changes the name", async ({ page, signIn }) => {
    const account = await createUser();
    const profile = new ProfilePage(page);
    await signIn(account);
    await profile.open();

    await profile.changeFirstName("Zofia");

    await expect(profile.heading(`Zofia ${account.lastName}`)).toBeVisible();
    await page.reload();
    await expect(profile.heading(`Zofia ${account.lastName}`)).toBeVisible();
  });

  test("a customer becomes a breeder", async ({ page, signIn }) => {
    const account = await createUser();
    const name = `Świeża Hodowla ${uniqueSuffix()}`;
    const profile = new ProfilePage(page);
    const navigation = new NavigationBar(page);
    await signIn(account);
    await profile.open();

    await profile.becomeBreeder(name);

    await expect(page).toHaveURL(/\/breeder\/breeding$/);
    await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
    await expect(navigation.link("Moja hodowla")).toBeVisible();
  });

  test("a deleted account cannot sign in again", async ({ page, signIn }) => {
    const account = await createUser();
    const profile = new ProfilePage(page);
    const loginPage = new LoginPage(page);
    await signIn(account);
    await profile.open();

    await profile.deleteAccount();

    await expect(page).toHaveURL(/\/$/);
    await expect(new NavigationBar(page).link("Logowanie/Rejestracja")).toBeVisible();
    await loginPage.open();
    await loginPage.signIn(account.email, PASSWORD);
    await expect(page.getByText("Nieprawidłowy e-mail lub hasło")).toBeVisible();
  });

  test("an account with a pending reservation cannot be deleted", async ({ page, signIn }) => {
    const { breeding } = await createBreeder();
    const offer = await createOffer(breeding.id);
    const account = await createUser();
    await database.reservation.create({ data: { offerId: offer.id, customerId: account.id } });
    const profile = new ProfilePage(page);
    await signIn(account);
    await profile.open();

    await profile.deleteAccount();

    await expect(page.getByRole("dialog")).toContainText(
      "Najpierw zakończ lub anuluj aktywne rezerwacje powiązane z tym kontem",
    );
    expect(await database.user.findUnique({ where: { id: account.id } })).not.toBeNull();
  });
});
