import type { Page } from "@playwright/test";

export class BreedingPage {
  constructor(private readonly page: Page) {}

  async open(breedingId: string) {
    await this.page.goto(`/breedings/${breedingId}`);
  }

  async openOwn() {
    await this.page.goto("/breeder/breeding");
  }

  heading(name: string) {
    return this.page.getByRole("heading", { name, level: 1 });
  }

  map(breedingName: string) {
    return this.page.getByRole("region", { name: `Mapa z lokalizacją hodowli ${breedingName}` });
  }

  offer(name: string) {
    return this.page.getByRole("article").filter({ has: this.page.getByRole("heading", { name, exact: true }) });
  }

  get addOfferButton() {
    return this.page.getByRole("button", { name: "Dodaj ofertę" });
  }

  async changeDescription(description: string) {
    await this.page.getByRole("button", { name: "Edytuj opis hodowli" }).click();
    await this.page.getByPlaceholder("Opis hodowli").fill(description);
    await this.page.getByRole("button", { name: "Zapisz opis" }).click();
  }

  async messageBreeder() {
    await this.page.getByRole("button", { name: "Napisz do hodowcy" }).click();
  }
}
