import { getPickupDateRange } from "@pet-finder/shared";
import type request from "supertest";
import { createCustomer } from "./accounts";
import { createBreederWithOffer } from "./offers";

export async function createReservationFor(label: string) {
  const breeder = await createBreederWithOffer(label);
  const offerId: string = breeder.offer.id;
  const customer = await createCustomer(label);
  const created = await customer.agent.post("/api/reservations").send({ offerId });
  const reservationId: string = created.body.reservation.id;
  return { breeder, customer, offerId, reservationId };
}

export function pay(agent: ReturnType<typeof request.agent>, reservationId: string, pickupDate = getPickupDateRange().max) {
  return agent.patch(`/api/reservations/${reservationId}/pay`).send({ pickupDate });
}
