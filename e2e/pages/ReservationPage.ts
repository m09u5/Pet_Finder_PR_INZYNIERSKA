import type { Page } from "@playwright/test";

export class ReservationPage {
  constructor(private readonly page: Page) {}

  get pickupDate() {
    return this.page.getByLabel("Na kiedy planujesz odbiór?");
  }

  async pay(pickupDate: string) {
    await this.pickupDate.fill(pickupDate);
    await this.page.getByRole("button", { name: /Opłać wstępną rezerwację/ }).click();
  }

  async cancel() {
    await this.page.getByRole("button", { name: "Anuluj rezerwację" }).click();
  }

  status(label: string) {
    return this.page.getByRole("main").getByText(label, { exact: true });
  }
}
