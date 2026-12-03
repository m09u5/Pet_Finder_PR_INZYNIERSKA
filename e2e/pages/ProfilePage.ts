import type { Page } from "@playwright/test";

export class ProfilePage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto("/profile");
  }

  heading(fullName: string) {
    return this.page.getByRole("heading", { name: fullName, level: 1 });
  }

  async changeFirstName(firstName: string) {
    await this.page.getByRole("button", { name: "Edytuj dane konta" }).click();
    await this.page.getByLabel("Imię", { exact: true }).fill(firstName);
    await this.page.getByRole("button", { name: "Zapisz zmiany" }).click();
  }

  async becomeBreeder(name: string) {
    await this.page.getByRole("button", { name: "Przejdź na konto dla hodowców" }).click();
    await this.page.getByPlaceholder("Nazwa hodowli").fill(name);
    await this.page.getByPlaceholder("Ulica i numer").fill("ul. Testowa 7");
    await this.page.getByPlaceholder("Miasto").fill("Wrocław");
    await this.page.getByPlaceholder("Kod pocztowy").fill("50-007");
    await this.page.getByRole("button", { name: "Załóż hodowlę" }).click();
  }

  async deleteAccount() {
    await this.page.getByRole("button", { name: "Usuń konto", exact: true }).click();
    await this.page.getByRole("dialog").getByRole("button", { name: "Tak, usuń konto" }).click();
  }
}
