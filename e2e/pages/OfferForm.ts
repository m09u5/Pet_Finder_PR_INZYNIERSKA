import type { Page } from "@playwright/test";

export class OfferForm {
  constructor(private readonly page: Page) {}

  get name() {
    return this.page.getByLabel("Imię zwierzęcia");
  }

  get price() {
    return this.page.getByLabel("Cena", { exact: true });
  }

  async fill({ name, breed, price }: { name: string; breed: string; price: number }) {
    await this.name.fill(name);
    await this.page.getByLabel("Gatunek").fill("cat");
    await this.page.getByLabel("Rasa").fill(breed);
    await this.page.getByLabel("Płeć").selectOption("MALE");
    await this.page.getByLabel("Data urodzenia").fill("2026-07-01");
    await this.price.fill(String(price));
  }

  async addPhoto(file: { name: string; mimeType: string; buffer: Buffer }) {
    await this.page.getByRole("article").getByLabel("Dodaj zdjęcia").last().setInputFiles(file);
  }

  async submit(label: "Dodaj ofertę" | "Zapisz zmiany") {
    await this.page.getByRole("button", { name: label }).click();
  }
}
