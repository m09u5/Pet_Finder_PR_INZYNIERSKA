import { createBreeder, createUser, uniqueSuffix } from "../../data/accounts";
import { createOffer } from "../../data/offers";
import { expect, test } from "../../fixtures/test";
import { BreedingPage } from "../../pages/BreedingPage";
import { ChatPage } from "../../pages/ChatPage";

test.describe("chat", () => {
  test("a customer and a breeder exchange messages live", async ({ page, signIn, openSession }) => {
    const { user: breeder, breeding } = await createBreeder();
    await createOffer(breeding.id);
    const customer = await createUser();
    const question = `Czy Luna jest dostępna? ${uniqueSuffix()}`;
    const answer = `Tak, zapraszam. ${uniqueSuffix()}`;
    const breedingPage = new BreedingPage(page);
    const customerChat = new ChatPage(page);
    await signIn(customer);
    await breedingPage.open(breeding.id);

    await breedingPage.messageBreeder();
    await expect(page).toHaveURL(/\/messages\/[\w-]+$/);
    await customerChat.send(question);
    await expect(customerChat.message(question)).toBeVisible();

    const breederPage = await openSession(breeder);
    const breederChat = new ChatPage(breederPage);
    await breederChat.openList();
    const socket = breederPage.waitForEvent("websocket");
    await breederChat.conversation(customer.lastName).click();
    await socket;
    await expect(breederChat.message(question)).toBeVisible();

    await breederChat.send(answer);

    await expect(customerChat.message(answer)).toBeVisible();
  });

  test("writing again opens the same conversation", async ({ page, signIn }) => {
    const { breeding } = await createBreeder();
    const customer = await createUser();
    const breedingPage = new BreedingPage(page);
    await signIn(customer);

    await breedingPage.open(breeding.id);
    await breedingPage.messageBreeder();
    await expect(page).toHaveURL(/\/messages\/[\w-]+$/);
    const firstUrl = page.url();

    await breedingPage.open(breeding.id);
    await breedingPage.messageBreeder();

    await expect(page).toHaveURL(firstUrl);
  });
});
