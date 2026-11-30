import type { ReservationStatus } from "./enums";

export interface PublicReservation {
  id: string;
  status: ReservationStatus;
  createdAt: string;
  pickupDate: string | null;
  paidAt: string | null;
  paymentDeadline: string;
  isExpired: boolean;
  depositAmount: number;
  offer: {
    id: string;
    name: string;
    species: string;
    breed: string;
    price: number;
  };
  breeding: {
    id: string;
    name: string;
    street: string;
    city: string;
    postalCode: string;
  };
  customer: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}
