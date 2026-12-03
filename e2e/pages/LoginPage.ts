import type { Page } from "@playwright/test";

export class LoginPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto("/login");
  }

  async signIn(email: string, password: string) {
    await this.page.getByPlaceholder("E-mail").fill(email);
    await this.page.getByPlaceholder("Hasło").fill(password);
    await this.page.getByRole("button", { name: "Zaloguj się" }).click();
  }
}
