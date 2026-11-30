import type { PublicReservation } from "@pet-finder/shared";
import type { ReservationWithRelations } from "../repositories/reservation.repository";
import { calculateDeposit } from "./reservationDeposit";
import { getPaymentDeadline } from "./reservationExpiry";

export function toPublicReservation(reservation: ReservationWithRelations): PublicReservation {
  const paymentDeadline = getPaymentDeadline(reservation.createdAt);
  const isExpired =
    reservation.status === "CANCELLED" && !reservation.paidAt && reservation.updatedAt >= paymentDeadline;

  return {
    id: reservation.id,
    status: reservation.status,
    createdAt: reservation.createdAt.toISOString(),
    pickupDate: reservation.pickupDate?.toISOString().slice(0, 10) ?? null,
    paidAt: reservation.paidAt?.toISOString() ?? null,
    paymentDeadline: paymentDeadline.toISOString(),
    isExpired,
    depositAmount: reservation.depositAmount?.toNumber() ?? calculateDeposit(reservation.offer.price.toNumber()),
    offer: {
      id: reservation.offer.id,
      name: reservation.offer.name,
      species: reservation.offer.species,
      breed: reservation.offer.breed,
      price: reservation.offer.price.toNumber(),
    },
    breeding: {
      id: reservation.offer.breeding.id,
      name: reservation.offer.breeding.name,
      street: reservation.offer.breeding.street,
      city: reservation.offer.breeding.city,
      postalCode: reservation.offer.breeding.postalCode,
    },
    customer: {
      id: reservation.customer.id,
      firstName: reservation.customer.firstName,
      lastName: reservation.customer.lastName,
      email: reservation.customer.email,
    },
  };
}
