import type { Page } from "@playwright/test";

export class OfferPage {
  constructor(private readonly page: Page) {}

  async open(offerId: string) {
    await this.page.goto(`/offers/${offerId}`);
  }

  heading(name: string) {
    return this.page.getByRole("heading", { name, exact: true });
  }

  get reserveButton() {
    return this.page.getByRole("button", { name: "Zarezerwuj" });
  }

  async reserve() {
    await this.reserveButton.click();
  }
}
