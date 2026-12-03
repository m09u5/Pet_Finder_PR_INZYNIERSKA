import type { Breeding, Offer, Reservation, User } from "@prisma/client";

export type ReservableOffer = Offer & {
  breeding: Pick<Breeding, "verificationStatus">;
};

export type ReservationWithRelations = Reservation & {
  offer: Offer & {
    breeding: Pick<Breeding, "id" | "name" | "street" | "city" | "postalCode" | "verificationStatus">;
  };
  customer: Pick<User, "id" | "firstName" | "lastName" | "email">;
};

export interface ReservationPayment {
  pickupDate: Date;
  depositAmount: number;
  paidAt: Date;
}

export interface ReservationRepository {
  findById(id: string): Promise<ReservationWithRelations | null>;
  countPendingForUser(userId: string): Promise<number>;
  listForCustomer(customerId: string): Promise<ReservationWithRelations[]>;
  listForBreeding(breedingId: string): Promise<ReservationWithRelations[]>;
  reserveOffer(offerId: string, customerId: string, validate: (offer: ReservableOffer | null) => void): Promise<Reservation>;
  pay(reservationId: string, payment: ReservationPayment, createdAfter: Date): Promise<boolean>;
  expireUnpaid(createdBefore: Date): Promise<number>;
  confirm(reservation: Reservation): Promise<boolean>;
  cancel(reservation: Reservation): Promise<boolean>;
}
