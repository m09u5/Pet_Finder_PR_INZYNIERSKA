import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "../../../src/config/prisma";
import { cleanUp, createCustomer } from "../../helpers/accounts";
import { createBreederWithOffer } from "../../helpers/offers";
import { pay } from "../../helpers/reservations";

afterAll(cleanUp);

describe("POST /api/reservations", () => {
  it("returns 403 for a BREEDER trying to reserve", async () => {
    const breeder = await createBreederWithOffer("self-reserve");
    const offerId = breeder.offer.id;

    const response = await breeder.agent.post("/api/reservations").send({ offerId });
    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("INSUFFICIENT_ROLE");
  });

  it("creates a PENDING reservation and immediately flips the animal to RESERVED", async () => {
    const breeder = await createBreederWithOffer("create");
    const offerId = breeder.offer.id;
    const customer = await createCustomer("create");

    const response = await customer.agent.post("/api/reservations").send({ offerId });

    expect(response.status).toBe(201);
    expect(response.body.reservation.status).toBe("PENDING");
    expect(response.body.reservation.offer.id).toBe(offerId);
    expect(response.body.reservation.customer.email).toBe(customer.email);

    const offer = await prisma.offer.findUnique({ where: { id: offerId } });
    expect(offer?.status).toBe("RESERVED");
  });

  it("rejects reserving an already-reserved animal with 409", async () => {
    const breeder = await createBreederWithOffer("double-book");
    const offerId = breeder.offer.id;
    const firstCustomer = await createCustomer("double-book-first");
    const secondCustomer = await createCustomer("double-book-second");

    await firstCustomer.agent.post("/api/reservations").send({ offerId });
    const response = await secondCustomer.agent.post("/api/reservations").send({ offerId });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("OFFER_NOT_AVAILABLE");
  });

  it("only lets one of two simultaneous reservation attempts on the same animal succeed", async () => {
    const breeder = await createBreederWithOffer("race");
    const offerId = breeder.offer.id;
    const customerA = await createCustomer("race-a");
    const customerB = await createCustomer("race-b");

    const [responseA, responseB] = await Promise.all([
      customerA.agent.post("/api/reservations").send({ offerId }),
      customerB.agent.post("/api/reservations").send({ offerId }),
    ]);

    const statuses = [responseA.status, responseB.status].sort();
    expect(statuses).toEqual([201, 409]);

    const activeReservations = await prisma.reservation.count({
      where: { offerId, status: { in: ["PENDING", "CONFIRMED"] } },
    });
    expect(activeReservations).toBe(1);
  });

  it("returns 404 for a non-existent offer", async () => {
    const customer = await createCustomer("missing-offer");
    const response = await customer.agent
      .post("/api/reservations")
      .send({ offerId: "00000000-0000-0000-0000-000000000000" });
    expect(response.status).toBe(404);
  });
});

describe("GET /api/reservations/mine and /incoming", () => {
  it("lists the customer's own reservation and the breeder's incoming reservation for the same record", async () => {
    const breeder = await createBreederWithOffer("lists");
    const offerId = breeder.offer.id;
    const customer = await createCustomer("lists");
    const created = await customer.agent.post("/api/reservations").send({ offerId });

    const mine = await customer.agent.get("/api/reservations/mine");
    expect(mine.status).toBe(200);
    expect(mine.body.reservations.map((r: { id: string }) => r.id)).toContain(created.body.reservation.id);

    const incoming = await breeder.agent.get("/api/reservations/incoming");
    expect(incoming.status).toBe(200);
    expect(incoming.body.reservations.map((r: { id: string }) => r.id)).toContain(created.body.reservation.id);
  });
});

describe("PATCH /api/reservations/:id/confirm", () => {
  it("returns 403 when a different breeder tries to confirm", async () => {
    const breeder = await createBreederWithOffer("confirm-owner");
    const offerId = breeder.offer.id;
    const customer = await createCustomer("confirm-owner");
    const created = await customer.agent.post("/api/reservations").send({ offerId });

    const intruder = await createBreederWithOffer("confirm-intruder");
    const response = await intruder.agent.patch(`/api/reservations/${created.body.reservation.id}/confirm`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("NOT_OWNER");
  });

  it("lets the owning breeder confirm a PENDING reservation, marking the animal SOLD", async () => {
    const breeder = await createBreederWithOffer("confirm-success");
    const offerId = breeder.offer.id;
    const customer = await createCustomer("confirm-success");
    const created = await customer.agent.post("/api/reservations").send({ offerId });
    await pay(customer.agent, created.body.reservation.id);

    const response = await breeder.agent.patch(`/api/reservations/${created.body.reservation.id}/confirm`);

    expect(response.status).toBe(200);
    expect(response.body.reservation.status).toBe("CONFIRMED");

    const offer = await prisma.offer.findUnique({ where: { id: offerId } });
    expect(offer?.status).toBe("SOLD");
  });

  it("rejects confirming a reservation that isn't PENDING", async () => {
    const breeder = await createBreederWithOffer("confirm-twice");
    const offerId = breeder.offer.id;
    const customer = await createCustomer("confirm-twice");
    const created = await customer.agent.post("/api/reservations").send({ offerId });
    await pay(customer.agent, created.body.reservation.id);
    await breeder.agent.patch(`/api/reservations/${created.body.reservation.id}/confirm`);

    const response = await breeder.agent.patch(`/api/reservations/${created.body.reservation.id}/confirm`);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_STATUS");
  });
});

describe("PATCH /api/reservations/:id/cancel", () => {
  it("lets the customer cancel their own PENDING reservation, freeing the animal", async () => {
    const breeder = await createBreederWithOffer("cancel-customer");
    const offerId = breeder.offer.id;
    const customer = await createCustomer("cancel-customer");
    const created = await customer.agent.post("/api/reservations").send({ offerId });

    const response = await customer.agent.patch(`/api/reservations/${created.body.reservation.id}/cancel`);

    expect(response.status).toBe(200);
    expect(response.body.reservation.status).toBe("CANCELLED");

    const offer = await prisma.offer.findUnique({ where: { id: offerId } });
    expect(offer?.status).toBe("AVAILABLE");
  });

  it("lets the owning breeder cancel a PENDING reservation too", async () => {
    const breeder = await createBreederWithOffer("cancel-breeder");
    const offerId = breeder.offer.id;
    const customer = await createCustomer("cancel-breeder");
    const created = await customer.agent.post("/api/reservations").send({ offerId });

    const response = await breeder.agent.patch(`/api/reservations/${created.body.reservation.id}/cancel`);

    expect(response.status).toBe(200);
    expect(response.body.reservation.status).toBe("CANCELLED");
  });

  it("returns 403 when an unrelated customer tries to cancel someone else's reservation", async () => {
    const breeder = await createBreederWithOffer("cancel-intruder");
    const offerId = breeder.offer.id;
    const customer = await createCustomer("cancel-intruder-owner");
    const created = await customer.agent.post("/api/reservations").send({ offerId });

    const intruder = await createCustomer("cancel-intruder");
    const response = await intruder.agent.patch(`/api/reservations/${created.body.reservation.id}/cancel`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("NOT_OWNER");
  });

  it("allows reserving the animal again after a cancellation", async () => {
    const breeder = await createBreederWithOffer("cancel-then-reserve");
    const offerId = breeder.offer.id;
    const firstCustomer = await createCustomer("cancel-then-reserve-first");
    const created = await firstCustomer.agent.post("/api/reservations").send({ offerId });
    await firstCustomer.agent.patch(`/api/reservations/${created.body.reservation.id}/cancel`);

    const secondCustomer = await createCustomer("cancel-then-reserve-second");
    const response = await secondCustomer.agent.post("/api/reservations").send({ offerId });

    expect(response.status).toBe(201);
  });
});
