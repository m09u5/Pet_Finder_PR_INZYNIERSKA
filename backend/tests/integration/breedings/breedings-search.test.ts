import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { prisma } from "../../../src/config/prisma";
import { app, cleanUp, createBreeding } from "../../helpers/accounts";
import { addOffer, type offerPayload } from "../../helpers/offers";

function uniqueSpecies(label: string) {
  return `${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function createListedBreeding(label: string, offer: Partial<typeof offerPayload> = {}) {
  const { breeding } = await createBreeding(label);
  await addOffer(breeding.id, offer);
  return breeding;
}

async function search(query: Record<string, string | number>) {
  const response = await request(app).get("/api/breedings").query({ limit: 100, ...query });
  return {
    ...response.body,
    ids: response.body.items?.map((item: { id: string }) => item.id),
  };
}

afterAll(cleanUp);

describe("GET /api/breedings - filtering, sorting, pagination", () => {
  it("returns a breeding once when it has several matching offers", async () => {
    const species = uniqueSpecies("once");
    const breeding = await createListedBreeding("search-once", { species });
    await addOffer(breeding.id, { species, name: "Max" });

    expect((await search({ species })).ids).toEqual([breeding.id]);
  });

  it("filters by species, excluding breedings whose offers don't match", async () => {
    const species = uniqueSpecies("papuga");
    const matching = await createListedBreeding("species-match", { species });
    const other = await createListedBreeding("species-other", { species: uniqueSpecies("chomik") });

    const { ids } = await search({ species });

    expect(ids).toContain(matching.id);
    expect(ids).not.toContain(other.id);
  });

  it("filters by price range and sex against the matching offer", async () => {
    const species = uniqueSpecies("gryzon");
    const cheapFemale = await createListedBreeding("price-cheap", { species, price: 100 });
    const priceyMale = await createListedBreeding("price-pricey", { species, price: 900, sex: "MALE" as never });

    expect((await search({ species, minPrice: 500, maxPrice: 1000 })).ids).toEqual([priceyMale.id]);
    expect((await search({ species, sex: "FEMALE" })).ids).toEqual([cheapFemale.id]);
  });

  it("hides breedings without any available offer", async () => {
    const species = uniqueSpecies("sold");
    const breeding = await createListedBreeding("search-sold", { species });
    await prisma.offer.updateMany({ where: { breedingId: breeding.id }, data: { status: "SOLD" } });

    expect((await search({ species })).ids).toEqual([]);
  });

  it("matches a keyword against the breeding name", async () => {
    const breeding = await createListedBreeding("keyword", { species: uniqueSpecies("keyword") });

    expect((await search({ q: breeding.name })).ids).toContain(breeding.id);
  });

  it("matches Polish species keywords against the stored species, combined with other words", async () => {
    const label = `species-keyword-${Date.now()}`;
    const breeding = await createListedBreeding(label, { species: "cat" });

    expect((await search({ q: `kot ${label}` })).ids).toContain(breeding.id);
    expect((await search({ q: `Kocięta ${label}` })).ids).toContain(breeding.id);
    expect((await search({ q: `kocieta ragdoll ${label}` })).ids).toContain(breeding.id);
    expect((await search({ q: label, species: "kot" })).ids).toContain(breeding.id);
    expect((await search({ q: `pies ${label}` })).ids).not.toContain(breeding.id);
    expect((await search({ q: label, species: "pies" })).ids).not.toContain(breeding.id);
  });

  it("sorts by the cheapest available offer of each breeding", async () => {
    const species = uniqueSpecies("sort");
    const expensive = await createListedBreeding("sort-expensive", { species, price: 800 });
    const cheap = await createListedBreeding("sort-cheap", { species, price: 100 });

    const ascending = await search({ species, sort: "price_asc" });

    expect(ascending.ids).toEqual([cheap.id, expensive.id]);
    expect(ascending.items[0].minPrice).toBe(100);
    expect((await search({ species, sort: "price_desc" })).ids).toEqual([expensive.id, cheap.id]);
  });

  it("reports the price range of the available offers only", async () => {
    const species = uniqueSpecies("range");
    const breeding = await createListedBreeding("search-range", { species, price: 700 });
    await addOffer(breeding.id, { species, price: 200, name: "Max" });
    const sold = await addOffer(breeding.id, { species, price: 5000, name: "Rex" });
    await prisma.offer.update({ where: { id: sold.id }, data: { status: "SOLD" } });

    const [item] = (await search({ species })).items;

    expect([item.minPrice, item.maxPrice]).toEqual([200, 700]);
  });

  it("lists the breeding with the most recently added offer first by default", async () => {
    const species = uniqueSpecies("newest");
    const first = await createListedBreeding("newest-first", { species });
    const second = await createListedBreeding("newest-second", { species });
    await addOffer(first.id, { species, name: "Max" });

    expect((await search({ species })).ids).toEqual([first.id, second.id]);
  });

  it("uses an offer photo as the cover until the breeding has gallery photos", async () => {
    const species = uniqueSpecies("cover");
    const breeding = await createListedBreeding("search-cover", { species });

    expect((await search({ species })).items[0].coverImage.id).toBe("placeholder");

    const offer = await prisma.offer.findFirstOrThrow({ where: { breedingId: breeding.id } });
    await prisma.image.create({
      data: { offerId: offer.id, url: "http://localhost/offer.jpg", storagePath: "offer.jpg" },
    });
    expect((await search({ species })).items[0].coverImage.url).toBe("http://localhost/offer.jpg");

    await prisma.image.create({
      data: { breedingId: breeding.id, url: "http://localhost/gallery.jpg", storagePath: "gallery.jpg" },
    });
    expect((await search({ species })).items[0].coverImage.url).toBe("http://localhost/gallery.jpg");
  });

  it("filters by radius around a point and reports distanceKm", async () => {
    const species = uniqueSpecies("geo");
    const near = await createListedBreeding("geo-near", { species });
    const far = await createListedBreeding("geo-far", { species });
    await prisma.breeding.update({ where: { id: near.id }, data: { latitude: 51.1079, longitude: 17.0385 } });
    await prisma.breeding.update({ where: { id: far.id }, data: { latitude: 52.2297, longitude: 21.0122 } });

    const result = await search({ species, lat: 51.11, lng: 17.03, radiusKm: 50 });

    expect(result.ids).toEqual([near.id]);
    expect(result.items[0].distanceKm).toBeLessThan(50);
  });

  it("rejects radiusKm without a location, and distance sorting without radiusKm", async () => {
    for (const query of [{ radiusKm: 20 }, { sort: "distance" }]) {
      const response = await request(app).get("/api/breedings").query(query);
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("paginates results respecting page and limit", async () => {
    const species = uniqueSpecies("page");
    for (const label of ["page-a", "page-b", "page-c"]) {
      await createListedBreeding(label, { species });
    }

    const firstPage = await search({ species, limit: 2, page: 1 });
    const secondPage = await search({ species, limit: 2, page: 2 });

    expect(firstPage.total).toBe(3);
    expect(firstPage.items).toHaveLength(2);
    expect(secondPage.items).toHaveLength(1);
  });
});
