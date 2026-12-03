import type { Page } from "@playwright/test";

export class SearchPage {
  constructor(private readonly page: Page) {}

  async open(query = "") {
    await this.page.goto(`/breedings${query}`);
  }

  get query() {
    return this.page.getByRole("searchbox", { name: "Szukaj" });
  }

  get breed() {
    return this.page.getByLabel("Rasa");
  }

  get sex() {
    return this.page.getByLabel("Płeć");
  }

  get minPrice() {
    return this.page.getByLabel("Cena od");
  }

  get maxPrice() {
    return this.page.getByLabel("Cena do");
  }

  get sort() {
    return this.page.getByLabel("Sortuj:");
  }

  get resultsTitle() {
    return this.page.getByRole("heading", { level: 1 });
  }

  get results() {
    return this.page.getByRole("main").getByRole("listitem");
  }

  result(breedingName: string) {
    return this.results.filter({ hasText: breedingName });
  }

  async useMyLocation() {
    await this.page.getByRole("button", { name: "Blisko mnie" }).click();
  }

  async resetFilters() {
    await this.page.getByRole("button", { name: "Wyczyść filtry" }).click();
  }
}
