import { createBreeder, createUser, PASSWORD } from "../../data/accounts";
import { expect, test } from "../../fixtures/test";
import { LoginPage } from "../../pages/LoginPage";
import { NavigationBar } from "../../pages/NavigationBar";

test.describe("session", () => {
  test("a user signs in, stays signed in after a reload and signs out", async ({ page }) => {
    const account = await createUser();
    const loginPage = new LoginPage(page);
    const navigation = new NavigationBar(page);

    await loginPage.open();
    await loginPage.signIn(account.email, PASSWORD);
    await expect(page).toHaveURL(/\/breedings$/);

    await page.reload();
    await expect(navigation.link("Moje rezerwacje")).toBeVisible();

    await navigation.signOut();
    await expect(navigation.link("Logowanie/Rejestracja")).toBeVisible();

    await page.reload();
    await expect(navigation.link("Logowanie/Rejestracja")).toBeVisible();
  });

  test("a wrong password is rejected", async ({ page }) => {
    const account = await createUser();
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.signIn(account.email, `${PASSWORD}-wrong`);

    await expect(page.getByText("Nieprawidłowy e-mail lub hasło")).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  const protectedPages = [
    { path: "/profile", message: "Zaloguj się, aby zobaczyć profil." },
    { path: "/messages", message: "Zaloguj się, aby zobaczyć wiadomości." },
    { path: "/reservations", message: "Ta strona jest tylko dla klientów." },
    { path: "/breeder/breeding", message: "Ta strona jest tylko dla hodowców." },
    { path: "/admin", message: "Ta strona jest tylko dla administratorów." },
  ];

  for (const { path, message } of protectedPages) {
    test(`a guest cannot use ${path}`, async ({ page }) => {
      await page.goto(path);

      await expect(page.getByRole("main")).toHaveText(message);
    });
  }

  test("the menu matches the breeder role", async ({ page, signIn }) => {
    const { user } = await createBreeder();
    const navigation = new NavigationBar(page);
    await signIn(user);

    await page.goto("/");

    await expect(navigation.link("Moja hodowla")).toBeVisible();
    await expect(navigation.link("Rezerwacje")).toBeVisible();
    await expect(navigation.link("Panel admina")).toBeHidden();
  });
});
