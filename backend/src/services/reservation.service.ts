import type { CreateReservationInput, PayReservationInput } from "@pet-finder/shared";
import { reservationRepository } from "../config/repositories";
import { calculateDeposit } from "../utils/reservationDeposit";
import { getExpiryCutoff } from "../utils/reservationExpiry";
import { assertAcceptsCustomers } from "../utils/validators/breeding.validators";
import { requireFound } from "../utils/validators/found.validators";
import {
  assertOfferReservable,
  assertPaid,
  assertPaymentWindowOpen,
  assertPending,
  assertReservationAccess,
  assertReservationOfBreeding,
  assertReservationOfCustomer,
  assertStatusChanged,
  assertUnpaid,
} from "../utils/validators/reservation.validators";

export async function createReservation(customerId: string, input: CreateReservationInput) {
  const { id } = await reservationRepository.reserveOffer(input.offerId, customerId, assertOfferReservable);
  return getReservationById(id);
}

export function listMyReservations(customerId: string) {
  return reservationRepository.listForCustomer(customerId);
}

export function listIncomingReservations(breedingId: string) {
  return reservationRepository.listForBreeding(breedingId);
}

export async function getMyReservation(reservationId: string, customerId: string) {
  const reservation = await getReservationById(reservationId);
  assertReservationOfCustomer(reservation, customerId);
  return reservation;
}

export async function payReservation(reservationId: string, customerId: string, input: PayReservationInput) {
  const reservation = await getMyReservation(reservationId, customerId);
  assertPending(reservation, "Można opłacić tylko aktywną rezerwację");
  assertUnpaid(reservation);
  assertPaymentWindowOpen(reservation);
  assertAcceptsCustomers(reservation.offer.breeding);

  const paidAt = new Date();
  const payment = {
    pickupDate: new Date(input.pickupDate),
    depositAmount: calculateDeposit(reservation.offer.price.toNumber()),
    paidAt,
  };
  assertStatusChanged(await reservationRepository.pay(reservationId, payment, getExpiryCutoff(paidAt)));
  return getReservationById(reservationId);
}

export function expireUnpaidReservations() {
  return reservationRepository.expireUnpaid(getExpiryCutoff());
}

export async function confirmReservation(reservationId: string, breedingId: string) {
  const reservation = await getReservationById(reservationId);
  assertReservationOfBreeding(reservation, breedingId);
  assertPending(reservation, "Można potwierdzić tylko oczekującą rezerwację");
  assertPaid(reservation);
  assertAcceptsCustomers(reservation.offer.breeding);
  assertStatusChanged(await reservationRepository.confirm(reservation));
  return getReservationById(reservationId);
}

export async function cancelReservation(reservationId: string, customerId: string, breedingId: string | null) {
  const reservation = await getReservationById(reservationId);
  assertReservationAccess(reservation, customerId, breedingId);
  assertPending(reservation, "Można anulować tylko oczekującą rezerwację");
  assertStatusChanged(await reservationRepository.cancel(reservation));
  return getReservationById(reservationId);
}

async function getReservationById(reservationId: string) {
  return requireFound(await reservationRepository.findById(reservationId), "Rezerwacja nie istnieje");
}
