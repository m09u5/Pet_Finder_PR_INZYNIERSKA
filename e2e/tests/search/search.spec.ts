import { createBreeder, uniqueSuffix } from "../../data/accounts";
import { database } from "../../data/database";
import { createOffer } from "../../data/offers";
import { expect, test } from "../../fixtures/test";
import { BreedingPage } from "../../pages/BreedingPage";
import { NavigationBar } from "../../pages/NavigationBar";
import { SearchPage } from "../../pages/SearchPage";

async function createSearchableBreedings() {
  const breed = `Szukana ${uniqueSuffix()}`;
  const cheap = await createBreeder({ latitude: 52.2297, longitude: 21.0122 });
  const expensive = await createBreeder({ latitude: 51.1079, longitude: 17.0385 });
  await createOffer(cheap.breeding.id, { breed, price: 1000, sex: "MALE" });
  await createOffer(expensive.breeding.id, { breed, price: 5000, sex: "FEMALE" });
  return { breed, cheap: cheap.breeding, expensive: expensive.breeding };
}

test.describe("searching for a breeding", () => {
  test("narrows the results with filters and restores them", async ({ page }) => {
    const { breed, cheap, expensive } = await createSearchableBreedings();
    const search = new SearchPage(page);
    await search.open();

    await search.breed.fill(breed);
    await expect(search.results).toHaveCount(2);

    await search.maxPrice.fill("2000");
    await expect(search.results).toHaveCount(1);
    await expect(search.result(cheap.name)).toBeVisible();

    await search.maxPrice.clear();
    await search.sex.selectOption("FEMALE");
    await expect(search.result(expensive.name)).toBeVisible();
    await expect(search.results).toHaveCount(1);

    await search.resetFilters();
    await expect(search.breed).toHaveValue("");
    await expect(search.sex).toHaveValue("");
  });

  test("sorts by price in both directions", async ({ page }) => {
    const { breed, cheap, expensive } = await createSearchableBreedings();
    const search = new SearchPage(page);
    await search.open(`?breed=${encodeURIComponent(breed)}`);

    await search.sort.selectOption("price_asc");
    await expect(search.results).toContainText([cheap.name, expensive.name]);

    await search.sort.selectOption("price_desc");
    await expect(search.results).toContainText([expensive.name, cheap.name]);
  });

  test("finds breedings near the user", async ({ page, context }) => {
    const { breed, expensive } = await createSearchableBreedings();
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: 51.11, longitude: 17.04 });
    const search = new SearchPage(page);
    await search.open(`?breed=${encodeURIComponent(breed)}`);
    await expect(search.results).toHaveCount(2);

    await search.useMyLocation();

    await expect(search.results).toHaveCount(1);
    await expect(search.result(expensive.name)).toContainText("mniej niż 1 km od Ciebie");
  });

  test("goes from the navigation bar to the breeding page", async ({ page }) => {
    const { breeding } = await createBreeder({ name: `Wyjątkowa ${uniqueSuffix()}` });
    await createOffer(breeding.id, { name: "Filemon" });
    const navigation = new NavigationBar(page);
    const search = new SearchPage(page);
    const breedingPage = new BreedingPage(page);
    await page.goto("/");

    await navigation.search(breeding.name);

    await expect(page).toHaveURL(/\/breedings\?q=/);
    await expect(navigation.root.getByPlaceholder("Szukaj pupila")).toBeHidden();
    await search.result(breeding.name).getByRole("link").click();
    await expect(breedingPage.heading(breeding.name)).toBeVisible();
    await expect(breedingPage.offer("Filemon")).toBeVisible();
    await expect(breedingPage.map(breeding.name)).toBeVisible();
  });

  test("lists only breedings that have an animal available", async ({ page }) => {
    const { breeding } = await createBreeder();
    const offer = await createOffer(breeding.id);
    await database.offer.update({ where: { id: offer.id }, data: { status: "SOLD" } });
    const search = new SearchPage(page);

    await search.open(`?q=${encodeURIComponent(breeding.name)}`);

    await expect(page.getByText("Brak hodowli z ofertami spełniającymi kryteria.")).toBeVisible();
  });

  test("hides a breeding that lost its verification, except from its owner", async ({ page, openSession }) => {
    const { user, breeding } = await createBreeder();
    const offer = await createOffer(breeding.id, { name: "Ukryta" });
    await database.breeding.update({ where: { id: breeding.id }, data: { verificationStatus: "REJECTED" } });
    const search = new SearchPage(page);
    const breedingPage = new BreedingPage(page);

    await search.open(`?q=${encodeURIComponent(breeding.name)}`);
    await expect(page.getByText("Brak hodowli z ofertami spełniającymi kryteria.")).toBeVisible();

    await breedingPage.open(breeding.id);
    await expect(page.getByText("Nie znaleziono hodowli.")).toBeVisible();

    await page.goto(`/offers/${offer.id}`);
    await expect(page.getByText("Nie znaleziono oferty.")).toBeVisible();

    const ownerPage = await openSession(user);
    await new BreedingPage(ownerPage).open(breeding.id);
    await expect(new BreedingPage(ownerPage).heading(breeding.name)).toBeVisible();
  });
});
