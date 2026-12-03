import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";
import { prisma } from "../../../src/config/prisma";
import { app, cleanUp, createAdmin, createBreeder, createCustomer, PASSWORD } from "../../helpers/accounts";
import { isStored, JPEG_BYTES, NOT_AN_IMAGE } from "../../helpers/files";
import { createBreederWithOffer } from "../../helpers/offers";
import { createReservationFor } from "../../helpers/reservations";

const breedingDetails = {
  name: "Nowa Hodowla",
  street: "ul. Testowa 2",
  city: "Wrocław",
  postalCode: "50-001",
};

afterAll(cleanUp);

describe("PATCH /api/users/me", () => {
  it("returns 401 without a session", async () => {
    const response = await request(app).patch("/api/users/me").send({});

    expect(response.status).toBe(401);
  });

  it("updates the name and phone and clears an emptied phone", async () => {
    const customer = await createCustomer("profile");
    const profile = { firstName: "Anna", lastName: "Nowak", phone: "500600700" };

    const updated = await customer.agent.patch("/api/users/me").send(profile);
    const cleared = await customer.agent.patch("/api/users/me").send({ ...profile, phone: "" });

    expect(updated.body.user).toMatchObject(profile);
    expect(cleared.body.user.phone).toBeNull();
  });

  it("ignores attempts to change the role or e-mail", async () => {
    const customer = await createCustomer("profile-role");

    const response = await customer.agent
      .patch("/api/users/me")
      .send({ firstName: "A", lastName: "B", phone: "", role: "ADMIN", email: "other@example.com" });

    expect(response.body.user.role).toBe("CUSTOMER");
    expect(response.body.user.email).toBe(customer.email);
  });

  it("rejects an empty name and a too short phone", async () => {
    const customer = await createCustomer("profile-invalid");

    const response = await customer.agent.patch("/api/users/me").send({ firstName: "", lastName: "B", phone: "1" });

    expect(response.status).toBe(400);
    expect(Object.keys(response.body.error.details)).toEqual(["firstName", "phone"]);
  });
});

describe("POST /api/users/me/breeding", () => {
  it("turns a customer into a breeder with a pending breeding and a fresh session", async () => {
    const customer = await createCustomer("upgrade");

    const response = await customer.agent
      .post("/api/users/me/breeding")
      .field("breeding", JSON.stringify(breedingDetails))
      .attach("logo", JPEG_BYTES, "logo.jpg");

    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe("BREEDER");

    const own = await customer.agent.get("/api/breedings/me");
    expect(own.status).toBe(200);
    expect(own.body.breeding.verificationStatus).toBe("PENDING");
    expect(own.body.breeding.name).toBe("Nowa Hodowla");
    const breeding = await prisma.breeding.findUniqueOrThrow({ where: { ownerId: customer.user.id } });
    expect(isStored(breeding.logoStoragePath!)).toBe(true);
  });

  it("keeps the conversations the user had as a customer", async () => {
    const seller = await createBreeder("upgrade-seller");
    const customer = await createCustomer("upgrade-chat");
    await customer.agent.post("/api/conversations").send({ breedingId: seller.breeding.id });

    await customer.agent.post("/api/users/me/breeding").send(breedingDetails);

    const conversations = await customer.agent.get("/api/conversations");
    expect(conversations.body.conversations).toHaveLength(1);
  });

  it("creates nothing when the logo is not an image", async () => {
    const customer = await createCustomer("upgrade-bad-logo");

    const response = await customer.agent
      .post("/api/users/me/breeding")
      .field("breeding", JSON.stringify(breedingDetails))
      .attach("logo", NOT_AN_IMAGE, "logo.jpg");

    expect(response.status).toBe(400);
    expect(await prisma.breeding.count({ where: { ownerId: customer.user.id } })).toBe(0);
  });

  it("is blocked while the customer has a pending reservation", async () => {
    const { customer } = await createReservationFor("upgrade-reserved");

    const response = await customer.agent.post("/api/users/me/breeding").send(breedingDetails);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("PENDING_RESERVATIONS");
  });

  it("returns 403 for someone who is already a breeder", async () => {
    const breeder = await createBreeder("upgrade-twice");

    const response = await breeder.agent.post("/api/users/me/breeding").send(breedingDetails);

    expect(response.status).toBe(403);
  });
});

describe("DELETE /api/users/me", () => {
  it("deletes the account and ends the session", async () => {
    const customer = await createCustomer("delete");

    const response = await customer.agent.delete("/api/users/me");

    expect(response.status).toBe(204);
    expect(await prisma.user.findUnique({ where: { id: customer.user.id } })).toBeNull();
    const login = await request(app).post("/api/auth/login").send({ email: customer.email, password: PASSWORD });
    expect(login.status).toBe(401);
  });

  it("removes the breeder's breeding, offers and stored files", async () => {
    const breeder = await createBreederWithOffer("delete-breeder");
    await breeder.agent.post("/api/breedings/me/logo").attach("logo", JPEG_BYTES, "logo.jpg");
    const image = await prisma.image.findFirstOrThrow({ where: { offerId: breeder.offer.id } });
    const breeding = await prisma.breeding.findUniqueOrThrow({ where: { id: breeder.breeding.id } });

    const response = await breeder.agent.delete("/api/users/me");

    expect(response.status).toBe(204);
    expect(await prisma.offer.count({ where: { breedingId: breeding.id } })).toBe(0);
    expect(isStored(image.storagePath)).toBe(false);
    expect(isStored(breeding.logoStoragePath!)).toBe(false);
  });

  it("is blocked for both sides while a reservation is pending", async () => {
    const { customer, breeder } = await createReservationFor("delete-reserved");

    const responses = [await customer.agent.delete("/api/users/me"), await breeder.agent.delete("/api/users/me")];

    expect(responses.map((response) => response.body.error.code)).toEqual([
      "PENDING_RESERVATIONS",
      "PENDING_RESERVATIONS",
    ]);
  });

  it("refuses to delete an administrator", async () => {
    const admin = await createAdmin("delete-admin");

    const response = await admin.agent.delete("/api/users/me");

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("ADMIN_ACCOUNT");
  });
});
