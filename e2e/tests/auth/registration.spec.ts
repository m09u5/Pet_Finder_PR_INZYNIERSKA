import { createUser, createVerificationToken, PASSWORD, uniqueEmail, uniqueSuffix } from "../../data/accounts";
import { database } from "../../data/database";
import { pngUpload } from "../../data/files";
import { expect, test } from "../../fixtures/test";
import { LoginPage } from "../../pages/LoginPage";
import { RegisterPage } from "../../pages/RegisterPage";

test.describe("registration", () => {
  test("a customer creates an account that waits for the e-mail confirmation", async ({ page }) => {
    const email = uniqueEmail("signup");
    const registerPage = new RegisterPage(page);
    const loginPage = new LoginPage(page);

    await registerPage.open();
    await registerPage.fillPersonalData({ email, password: PASSWORD });
    await registerPage.submit();

    await expect(page.getByText("Wysłaliśmy na Twój e-mail link potwierdzający.")).toBeVisible();

    await loginPage.open();
    await loginPage.signIn(email, PASSWORD);

    await expect(page.getByText("Potwierdź adres e-mail, aby się zalogować")).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("a breeder registers with a logo and gets an unverified breeding", async ({ page }) => {
    const email = uniqueEmail("signup-breeder");
    const name = `Nowa Hodowla ${uniqueSuffix()}`;
    const registerPage = new RegisterPage(page);

    await registerPage.open();
    await registerPage.chooseBreederAccount();
    await registerPage.fillPersonalData({ email, password: PASSWORD });
    await registerPage.fillBreedingData(name);
    await registerPage.chooseLogo(pngUpload("logo.png"));
    await registerPage.submit();

    await expect(page.getByRole("link", { name: "Przejdź do logowania" })).toBeVisible();
    const account = await database.user.findUniqueOrThrow({ where: { email }, include: { breeding: true } });
    expect(account.role).toBe("BREEDER");
    expect(account.breeding).toMatchObject({ name, verificationStatus: "PENDING" });
    expect(account.breeding?.logoUrl).toBeTruthy();
  });

  test("an e-mail address can be used only once", async ({ page }) => {
    const existing = await createUser();
    const registerPage = new RegisterPage(page);

    await registerPage.open();
    await registerPage.fillPersonalData({ email: existing.email, password: PASSWORD });
    await registerPage.submit();

    await expect(page.getByText("Konto z tym adresem e-mail już istnieje")).toBeVisible();
  });

  test("the confirmation link activates the account", async ({ page }) => {
    const account = await createUser({ emailVerified: false });
    const token = await createVerificationToken(account.id);
    const loginPage = new LoginPage(page);

    await page.goto(`/verify-email?token=${token}`);
    await page.getByRole("link", { name: "Przejdź do logowania" }).click();
    await loginPage.signIn(account.email, PASSWORD);

    await expect(page).toHaveURL(/\/breedings$/);
  });
});
