import type { Page } from "@playwright/test";

export class NavigationBar {
  constructor(private readonly page: Page) {}

  get root() {
    return this.page.getByRole("navigation");
  }

  link(name: string) {
    return this.root.getByRole("link", { name, exact: true });
  }

  async search(query: string) {
    await this.root.getByPlaceholder("Szukaj pupila").fill(query);
    await this.root.getByPlaceholder("Szukaj pupila").press("Enter");
  }

  async signOut() {
    await this.root.getByRole("button", { name: "Wyloguj" }).click();
  }
}
