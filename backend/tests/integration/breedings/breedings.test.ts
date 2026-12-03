import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { prisma } from "../../../src/config/prisma";
import { app, cleanUp, createBreeder, createCustomer } from "../../helpers/accounts";
import { isStored, JPEG_BYTES, NOT_AN_IMAGE } from "../../helpers/files";
import { addOffer } from "../../helpers/offers";

const MISSING_ID = "00000000-0000-0000-0000-000000000000";

async function findLogoPath(breedingId: string) {
  return (await prisma.breeding.findUniqueOrThrow({ where: { id: breedingId } })).logoStoragePath;
}

afterAll(cleanUp);

describe("GET /api/breedings/me", () => {
  it("returns 401 without a session", async () => {
    const response = await request(app).get("/api/breedings/me");

    expect(response.status).toBe(401);
  });

  it("returns 403 for a CUSTOMER", async () => {
    const customer = await createCustomer("breeding-customer");

    const response = await customer.agent.get("/api/breedings/me");

    expect(response.status).toBe(403);
  });

  it("returns the caller's own breeding, also before it has any offer", async () => {
    const breeder = await createBreeder("breeding-mine", "PENDING");

    const response = await breeder.agent.get("/api/breedings/me");

    expect(response.status).toBe(200);
    expect(response.body.breeding.name).toBe(breeder.breeding.name);
    expect(response.body.breeding.ownerId).toBe(breeder.user.id);
    expect(response.body.breeding.offers).toEqual([]);
    expect(response.body.breeding.images[0].id).toBe("placeholder");
  });
});

describe("PATCH /api/breedings/me", () => {
  it("lets the breeder update the description, leaving the name untouched", async () => {
    const breeder = await createBreeder("breeding-description");

    const response = await breeder.agent.patch("/api/breedings/me").send({ description: "Nowy opis hodowli." });

    expect(response.status).toBe(200);
    expect(response.body.breeding.description).toBe("Nowy opis hodowli.");
    expect(response.body.breeding.name).toBe(breeder.breeding.name);
  });
});

describe("GET /api/breedings/:id", () => {
  it("shows the breeding with all its offers", async () => {
    const breeder = await createBreeder("breeding-page");
    await addOffer(breeder.breeding.id, { name: "Luna" });
    await addOffer(breeder.breeding.id, { name: "Max" });

    const response = await request(app).get(`/api/breedings/${breeder.breeding.id}`);

    expect(response.status).toBe(200);
    expect(response.body.breeding.offers.map((offer: { name: string }) => offer.name)).toEqual(["Luna", "Max"]);
  });

  it("returns 404 for a non-existent breeding", async () => {
    const response = await request(app).get(`/api/breedings/${MISSING_ID}`);

    expect(response.status).toBe(404);
  });
});

describe("POST /api/breedings/me/images", () => {
  it("adds gallery photos even before the first offer", async () => {
    const breeder = await createBreeder("gallery");

    const response = await breeder.agent.post("/api/breedings/me/images").attach("images", JPEG_BYTES, "a.jpg");

    expect(response.status).toBe(201);
    const page = await request(app).get(`/api/breedings/${breeder.breeding.id}`);
    expect(page.body.breeding.images.map((image: { id: string }) => image.id)).toEqual([response.body.images[0].id]);
  });

  it("returns 403 for an unverified breeding", async () => {
    const breeder = await createBreeder("gallery-pending", "PENDING");

    const response = await breeder.agent.post("/api/breedings/me/images").attach("images", JPEG_BYTES, "a.jpg");

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("BREEDER_NOT_VERIFIED");
  });

  it("lets only the owner delete a gallery photo", async () => {
    const breeder = await createBreeder("gallery-delete");
    const intruder = await createBreeder("gallery-delete-intruder");
    const uploaded = await breeder.agent.post("/api/breedings/me/images").attach("images", JPEG_BYTES, "a.jpg");
    const imageId = uploaded.body.images[0].id;

    const forbidden = await intruder.agent.delete(`/api/images/${imageId}`);
    const deleted = await breeder.agent.delete(`/api/images/${imageId}`);

    expect(forbidden.status).toBe(403);
    expect(deleted.status).toBe(204);
  });
});

describe("breeding logo", () => {
  it("stores the logo in a separate folder, replaces it and removes it", async () => {
    const { agent, breeding } = await createBreeder("logo", "PENDING");

    const first = await agent.post("/api/breedings/me/logo").attach("logo", JPEG_BYTES, "logo.jpg");
    const firstPath = await findLogoPath(breeding.id);

    expect(first.status).toBe(200);
    expect(firstPath).toMatch(new RegExp(`^breeder-logos/${breeding.id}/`));
    expect(first.body.breeding.logoUrl).toContain(firstPath);
    expect(isStored(firstPath!)).toBe(true);

    await agent.post("/api/breedings/me/logo").attach("logo", JPEG_BYTES, "new.jpg");
    const secondPath = await findLogoPath(breeding.id);

    expect(secondPath).not.toBe(firstPath);
    expect(isStored(firstPath!)).toBe(false);

    const removed = await agent.delete("/api/breedings/me/logo");

    expect(removed.status).toBe(200);
    expect(removed.body.breeding.logoUrl).toBeNull();
    expect(isStored(secondPath!)).toBe(false);
  });

  it("rejects a missing file, a non-image and more than one file", async () => {
    const { agent, breeding } = await createBreeder("logo-invalid");

    const responses = [
      await agent.post("/api/breedings/me/logo"),
      await agent.post("/api/breedings/me/logo").attach("logo", NOT_AN_IMAGE, "logo.jpg"),
      await agent.post("/api/breedings/me/logo").attach("logo", JPEG_BYTES, "a.jpg").attach("logo", JPEG_BYTES, "b.jpg"),
    ];

    expect(responses.map((response) => response.body.error.code)).toEqual([
      "NO_FILES",
      "INVALID_FILE_TYPE",
      "INVALID_UPLOAD",
    ]);
    expect(await findLogoPath(breeding.id)).toBeNull();
  });
});
