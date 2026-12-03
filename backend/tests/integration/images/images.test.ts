import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { prisma } from "../../../src/config/prisma";
import { app, cleanUp, createCustomer } from "../../helpers/accounts";
import { JPEG_BYTES, NOT_AN_IMAGE } from "../../helpers/files";
import { createBreederWithOffer } from "../../helpers/offers";

const MISSING_ID = "00000000-0000-0000-0000-000000000000";

afterAll(cleanUp);

describe("POST /api/offers/:id/images", () => {
  it("returns 401 without a session", async () => {
    const response = await request(app).post(`/api/offers/${MISSING_ID}/images`);

    expect(response.status).toBe(401);
  });

  it("returns 403 for a CUSTOMER", async () => {
    const customer = await createCustomer("image-customer");

    const response = await customer.agent
      .post(`/api/offers/${MISSING_ID}/images`)
      .attach("images", JPEG_BYTES, "photo.jpg");

    expect(response.status).toBe(403);
  });

  it("rejects a file whose content is not actually an image, regardless of its extension", async () => {
    const breeder = await createBreederWithOffer("bad-file");

    const response = await breeder.agent
      .post(`/api/offers/${breeder.offer.id}/images`)
      .attach("images", NOT_AN_IMAGE, "totally-a-photo.jpg");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_FILE_TYPE");
  });

  it("adds a photo to the offer", async () => {
    const breeder = await createBreederWithOffer("offer-photo");

    const response = await breeder.agent
      .post(`/api/offers/${breeder.offer.id}/images`)
      .attach("images", JPEG_BYTES, "photo.jpg");

    expect(response.status).toBe(201);
    const offer = await request(app).get(`/api/offers/${breeder.offer.id}`);
    expect(offer.body.offer.images).toHaveLength(2);
  });

  it("saves none of the files when one of them is not an image", async () => {
    const breeder = await createBreederWithOffer("partial-upload");

    const response = await breeder.agent
      .post(`/api/offers/${breeder.offer.id}/images`)
      .attach("images", JPEG_BYTES, "good.jpg")
      .attach("images", NOT_AN_IMAGE, "bad.jpg");

    expect(response.status).toBe(400);
    expect(await prisma.image.count({ where: { offerId: breeder.offer.id } })).toBe(1);
  });
});

describe("upload limits", () => {
  it("returns 413 for a file over the size limit", async () => {
    const breeder = await createBreederWithOffer("too-large");

    const response = await breeder.agent
      .post(`/api/offers/${breeder.offer.id}/images`)
      .attach("images", Buffer.alloc(5 * 1024 * 1024 + 1), "huge.jpg");

    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe("FILE_TOO_LARGE");
  });

  it("returns 400 for an unexpected file field", async () => {
    const breeder = await createBreederWithOffer("wrong-field");

    const response = await breeder.agent
      .post(`/api/offers/${breeder.offer.id}/images`)
      .attach("photo", JPEG_BYTES, "photo.jpg");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_UPLOAD");
  });
});

describe("DELETE /api/images/:id", () => {
  it("does not allow deleting the last photo of an offer", async () => {
    const breeder = await createBreederWithOffer("last-photo");
    const imageId = breeder.offer.images[0].id;

    const response = await breeder.agent.delete(`/api/images/${imageId}`);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("LAST_OFFER_IMAGE");
    expect(await prisma.image.count({ where: { id: imageId } })).toBe(1);
  });

  it("lets only the owner delete a photo once another one exists", async () => {
    const breeder = await createBreederWithOffer("replace-photo");
    const intruder = await createBreederWithOffer("replace-photo-intruder");
    await breeder.agent.post(`/api/offers/${breeder.offer.id}/images`).attach("images", JPEG_BYTES, "second.jpg");
    const imageId = breeder.offer.images[0].id;

    const forbidden = await intruder.agent.delete(`/api/images/${imageId}`);
    const deleted = await breeder.agent.delete(`/api/images/${imageId}`);

    expect(forbidden.status).toBe(403);
    expect(deleted.status).toBe(204);
  });
});
