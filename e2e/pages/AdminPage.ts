import type { Page } from "@playwright/test";

export class AdminPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto("/admin");
  }

  breedingName(name: string) {
    return this.page.getByRole("main").getByText(name, { exact: true });
  }

  pendingCard(name: string) {
    return this.page
      .getByRole("main")
      .locator("div")
      .filter({ has: this.page.getByText(name, { exact: true }) })
      .filter({ has: this.page.getByRole("button", { name: "Zweryfikuj" }) })
      .last();
  }

  async verify(name: string) {
    await this.pendingCard(name).getByRole("button", { name: "Zweryfikuj" }).click();
  }

  async reject(name: string) {
    await this.pendingCard(name).getByRole("button", { name: "Odrzuć" }).click();
  }

  get pageIndicator() {
    return this.page.getByText(/^Strona \d+ z \d+$/);
  }

  async findOnFollowingPages(name: string) {
    const next = this.page.getByRole("button", { name: "Następna" });

    while (!(await this.breedingName(name).isVisible()) && (await next.isEnabled())) {
      const current = await this.pageIndicator.innerText();
      await next.click();
      await this.pageIndicator.filter({ hasNotText: current }).waitFor();
      await this.page.getByRole("main").getByText("Ładowanie...").waitFor({ state: "hidden" });
    }
  }
}
