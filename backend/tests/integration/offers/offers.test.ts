import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { prisma } from "../../../src/config/prisma";
import { app, cleanUp, createBreeder, createCustomer } from "../../helpers/accounts";
import { JPEG_BYTES, NOT_AN_IMAGE } from "../../helpers/files";
import { createBreederWithOffer, offerPayload, postOffer } from "../../helpers/offers";

const MISSING_ID = "00000000-0000-0000-0000-000000000000";

afterAll(cleanUp);

describe("POST /api/offers", () => {
  it("returns 403 for a CUSTOMER", async () => {
    const customer = await createCustomer("offer-customer");

    const response = await postOffer(customer.agent);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("INSUFFICIENT_ROLE");
  });

  it("returns 403 for a breeding pending verification", async () => {
    const breeder = await createBreeder("offer-pending", "PENDING");

    const response = await postOffer(breeder.agent);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("BREEDER_NOT_VERIFIED");
  });

  it("creates an available offer with its photo, belonging to the breeding", async () => {
    const breeder = await createBreeder("offer-create");

    const response = await postOffer(breeder.agent, { ...offerPayload, motherName: "Aurora", fatherName: "Snaff" });

    expect(response.status).toBe(201);
    expect(response.body.offer.breedingId).toBe(breeder.breeding.id);
    expect(response.body.offer.breeding.name).toBe(breeder.breeding.name);
    expect(response.body.offer.status).toBe("AVAILABLE");
    expect(response.body.offer.price).toBe(3500);
    expect(response.body.offer.motherName).toBe("Aurora");
    expect(response.body.offer.images).toHaveLength(1);
    expect(response.body.offer.images[0].id).not.toBe("placeholder");
  });

  it("gives one breeding many separate offers", async () => {
    const breeder = await createBreeder("offer-many");

    const first = await postOffer(breeder.agent);
    const second = await postOffer(breeder.agent, { ...offerPayload, name: "Max", sex: "MALE" });

    expect(second.status).toBe(201);
    expect(second.body.offer.id).not.toBe(first.body.offer.id);
    expect(await prisma.offer.count({ where: { breedingId: breeder.breeding.id } })).toBe(2);
  });

  it("rejects an offer without a valid photo or data and creates nothing", async () => {
    const breeder = await createBreeder("offer-no-photo");
    const offer = JSON.stringify(offerPayload);

    const responses = [
      await breeder.agent.post("/api/offers").send({ offer: offerPayload }),
      await breeder.agent.post("/api/offers").field("offer", offer),
      await breeder.agent.post("/api/offers").field("offer", offer).attach("images", NOT_AN_IMAGE, "photo.jpg"),
      await breeder.agent.post("/api/offers").field("offer", "{").attach("images", JPEG_BYTES, "photo.jpg"),
    ];

    expect(responses.map((response) => response.body.error.code)).toEqual([
      "NO_FILES",
      "NO_FILES",
      "INVALID_FILE_TYPE",
      "INVALID_JSON",
    ]);
    expect(await prisma.offer.count({ where: { breedingId: breeder.breeding.id } })).toBe(0);
  });

  it("rejects an invalid payload with 400", async () => {
    const breeder = await createBreeder("offer-invalid");

    const response = await postOffer(breeder.agent, { ...offerPayload, price: -5 });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects a different species within a single-species breeding", async () => {
    const breeder = await createBreederWithOffer("offer-species");

    const response = await postOffer(breeder.agent, { ...offerPayload, name: "Rex", species: "dog" });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("SPECIES_MISMATCH");
    expect(await prisma.offer.count({ where: { breedingId: breeder.breeding.id } })).toBe(1);
  });
});

describe("GET /api/offers/:id", () => {
  it("returns the offer together with its breeding", async () => {
    const breeder = await createBreederWithOffer("offer-detail");

    const response = await request(app).get(`/api/offers/${breeder.offer.id}`);

    expect(response.status).toBe(200);
    expect(response.body.offer.name).toBe("Luna");
    expect(response.body.offer.breeding.id).toBe(breeder.breeding.id);
    expect(response.body.offer.breeding.city).toBe("Warszawa");
  });

  it("returns 404 for a non-existent offer", async () => {
    const response = await request(app).get(`/api/offers/${MISSING_ID}`);

    expect(response.status).toBe(404);
  });
});

describe("PUT /api/offers/:id", () => {
  it("returns 403 when a different breeder tries to edit the offer", async () => {
    const owner = await createBreederWithOffer("offer-owner");
    const intruder = await createBreeder("offer-intruder");

    const response = await intruder.agent.put(`/api/offers/${owner.offer.id}`).send({ price: 1 });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("NOT_OWNER");
  });

  it("lets the owner update the offer and clear a parent name", async () => {
    const breeder = await createBreeder("offer-editor");
    const created = await postOffer(breeder.agent, { ...offerPayload, fatherName: "Snaff" });

    const response = await breeder.agent
      .put(`/api/offers/${created.body.offer.id}`)
      .send({ name: "Bella", price: 3300, fatherName: "" });

    expect(response.status).toBe(200);
    expect(response.body.offer.name).toBe("Bella");
    expect(response.body.offer.price).toBe(3300);
    expect(response.body.offer.fatherName).toBe("");
  });
});

describe("DELETE /api/offers/:id", () => {
  it("deactivates only that offer and hides it from the public breeding page", async () => {
    const breeder = await createBreederWithOffer("offer-deactivate");
    const other = await postOffer(breeder.agent, { ...offerPayload, name: "Max" });

    const response = await breeder.agent.delete(`/api/offers/${breeder.offer.id}`);
    expect(response.status).toBe(204);

    const publicPage = await request(app).get(`/api/breedings/${breeder.breeding.id}`);
    expect(publicPage.body.breeding.offers.map((offer: { id: string }) => offer.id)).toEqual([other.body.offer.id]);

    const ownPage = await breeder.agent.get("/api/breedings/me");
    expect(ownPage.body.breeding.offers).toHaveLength(2);
  });
});
