import type { Page } from "@playwright/test";

export class ChatPage {
  constructor(private readonly page: Page) {}

  async openList() {
    await this.page.goto("/messages");
  }

  conversation(title: string) {
    return this.page.getByRole("main").getByRole("link", { name: new RegExp(title) });
  }

  message(content: string) {
    return this.page.getByRole("main").getByText(content, { exact: true });
  }

  async send(content: string) {
    await this.page.getByPlaceholder("Napisz wiadomość...").fill(content);
    await this.page.getByRole("button", { name: "Wyślij" }).click();
  }
}
