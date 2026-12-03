import type { VerificationStatus } from "@pet-finder/shared";
import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "../../../src/config/prisma";
import { app, cleanUp, createAdmin, createCustomer } from "../../helpers/accounts";
import { createBreederWithOffer } from "../../helpers/offers";
import { createReservationFor, pay } from "../../helpers/reservations";

afterAll(cleanUp);

function setStatus(breedingId: string, verificationStatus: VerificationStatus) {
  return prisma.breeding.update({ where: { id: breedingId }, data: { verificationStatus } });
}

async function createRejectedBreeder(label: string) {
  const breeder = await createBreederWithOffer(label);
  await setStatus(breeder.breeding.id, "REJECTED");
  return breeder;
}

describe("visibility of a breeding that lost its verification", () => {
  it("leaves it out of the search results", async () => {
    const breeder = await createBreederWithOffer("visibility-search");
    const search = () => request(app).get("/api/breedings").query({ q: breeder.breeding.name });
    expect((await search()).body.total).toBe(1);

    await setStatus(breeder.breeding.id, "REJECTED");

    expect((await search()).body.total).toBe(0);
  });

  it.each<VerificationStatus>(["PENDING", "REJECTED"])("hides a %s breeding page and offer", async (status) => {
    const breeder = await createBreederWithOffer(`visibility-${status.toLowerCase()}`);
    const customer = await createCustomer(`visibility-${status.toLowerCase()}`);
    await setStatus(breeder.breeding.id, status);

    for (const viewer of [request(app), customer.agent]) {
      expect((await viewer.get(`/api/breedings/${breeder.breeding.id}`)).status).toBe(404);
      expect((await viewer.get(`/api/offers/${breeder.offer.id}`)).status).toBe(404);
    }
  });

  it("still shows it to its owner and to an administrator", async () => {
    const breeder = await createRejectedBreeder("visibility-owner");
    const admin = await createAdmin("visibility-admin");

    for (const viewer of [breeder.agent, admin.agent]) {
      expect((await viewer.get(`/api/breedings/${breeder.breeding.id}`)).status).toBe(200);
      expect((await viewer.get(`/api/offers/${breeder.offer.id}`)).status).toBe(200);
    }
  });

  it("treats an invalid session as a guest on public pages", async () => {
    const breeder = await createBreederWithOffer("visibility-session");

    const response = await request(app)
      .get(`/api/breedings/${breeder.breeding.id}`)
      .set("Cookie", "access_token=broken");

    expect(response.status).toBe(200);
  });

  it("refuses a new reservation and leaves the animal available", async () => {
    const breeder = await createRejectedBreeder("visibility-reserve");
    const customer = await createCustomer("visibility-reserve");

    const response = await customer.agent.post("/api/reservations").send({ offerId: breeder.offer.id });

    expect(response.status).toBe(404);
    expect((await prisma.offer.findUniqueOrThrow({ where: { id: breeder.offer.id } })).status).toBe("AVAILABLE");
  });

  it("refuses a payment but lets the customer cancel", async () => {
    const { breeder, customer, reservationId } = await createReservationFor("visibility-pay");
    await setStatus(breeder.breeding.id, "REJECTED");

    const payment = await pay(customer.agent, reservationId);
    const cancellation = await customer.agent.patch(`/api/reservations/${reservationId}/cancel`);

    expect(payment.status).toBe(409);
    expect(payment.body.error.code).toBe("BREEDING_UNAVAILABLE");
    expect(cancellation.status).toBe(200);
  });

  it("refuses a confirmation of an already paid reservation", async () => {
    const { breeder, customer, reservationId } = await createReservationFor("visibility-confirm");
    await pay(customer.agent, reservationId);
    await setStatus(breeder.breeding.id, "REJECTED");

    const response = await breeder.agent.patch(`/api/reservations/${reservationId}/confirm`);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("BREEDING_UNAVAILABLE");
  });

  it("blocks new conversations but keeps the existing ones", async () => {
    const breeder = await createBreederWithOffer("visibility-chat");
    const known = await createCustomer("visibility-chat-known");
    const stranger = await createCustomer("visibility-chat-new");
    const body = { breedingId: breeder.breeding.id };
    const first = await known.agent.post("/api/conversations").send(body);
    await setStatus(breeder.breeding.id, "REJECTED");

    const again = await known.agent.post("/api/conversations").send(body);
    const blocked = await stranger.agent.post("/api/conversations").send(body);

    expect(again.body.conversation.id).toBe(first.body.conversation.id);
    expect(blocked.status).toBe(409);
    expect(blocked.body.error.code).toBe("BREEDING_UNAVAILABLE");
  });
});
