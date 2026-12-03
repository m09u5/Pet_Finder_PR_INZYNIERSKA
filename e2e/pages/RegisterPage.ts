import type { Page } from "@playwright/test";

export class RegisterPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto("/register");
  }

  async chooseBreederAccount() {
    await this.page.getByRole("button", { name: "Hodowca" }).click();
  }

  async fillPersonalData({ email, password }: { email: string; password: string }) {
    await this.page.getByPlaceholder("Imię").fill("Anna");
    await this.page.getByPlaceholder("Nazwisko").fill("Rejestrowana");
    await this.page.getByPlaceholder("E-mail").fill(email);
    await this.page.getByPlaceholder("Hasło (min. 8 znaków)").fill(password);
  }

  async fillBreedingData(name: string) {
    await this.page.getByPlaceholder("Nazwa hodowli").fill(name);
    await this.page.getByPlaceholder("Ulica i numer").fill("ul. Testowa 5");
    await this.page.getByPlaceholder("Miasto").fill("Wrocław");
    await this.page.getByPlaceholder("Kod pocztowy").fill("50-005");
  }

  async chooseLogo(file: { name: string; mimeType: string; buffer: Buffer }) {
    await this.page.getByLabel("Wybierz logo").setInputFiles(file);
  }

  async submit() {
    await this.page.getByRole("button", { name: "Zarejestruj się" }).click();
  }
}
