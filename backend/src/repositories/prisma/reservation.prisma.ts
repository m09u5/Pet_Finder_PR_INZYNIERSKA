import { Prisma, type Reservation } from "@prisma/client";
import type { OfferStatus, ReservationStatus } from "@pet-finder/shared";
import { prisma } from "../../config/prisma";
import { offerNotAvailableError } from "../../utils/validators/reservation.validators";
import type { ReservableOffer, ReservationPayment, ReservationRepository } from "../reservation.repository";

const reservationInclude = {
  offer: {
    include: {
      breeding: {
        select: { id: true, name: true, street: true, city: true, postalCode: true, verificationStatus: true },
      },
    },
  },
  customer: { select: { id: true, firstName: true, lastName: true, email: true } },
} as const;

export class PrismaReservationRepository implements ReservationRepository {
  findById(id: string) {
    return prisma.reservation.findUnique({ where: { id }, include: reservationInclude });
  }

  countPendingForUser(userId: string) {
    return prisma.reservation.count({
      where: { status: "PENDING", OR: [{ customerId: userId }, { offer: { breeding: { ownerId: userId } } }] },
    });
  }

  listForCustomer(customerId: string) {
    return prisma.reservation.findMany({
      where: { customerId },
      include: reservationInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  listForBreeding(breedingId: string) {
    return prisma.reservation.findMany({
      where: { offer: { breedingId } },
      include: reservationInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  async reserveOffer(offerId: string, customerId: string, validate: (offer: ReservableOffer | null) => void) {
    try {
      return await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM offers WHERE id = ${offerId} FOR UPDATE`;
        const offer = await tx.offer.findUnique({
          where: { id: offerId },
          include: { breeding: { select: { verificationStatus: true } } },
        });
        validate(offer);

        const reservation = await tx.reservation.create({ data: { offerId, customerId } });
        await tx.offer.update({ where: { id: offerId }, data: { status: "RESERVED" } });
        return reservation;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw offerNotAvailableError();
      }
      throw error;
    }
  }

  async pay(reservationId: string, payment: ReservationPayment, createdAfter: Date) {
    const { count } = await prisma.reservation.updateMany({
      where: { id: reservationId, status: "PENDING", paidAt: null, createdAt: { gt: createdAfter } },
      data: payment,
    });
    return count === 1;
  }

  async expireUnpaid(createdBefore: Date) {
    const overdue = await prisma.reservation.findMany({
      where: { status: "PENDING", paidAt: null, createdAt: { lte: createdBefore } },
    });

    let expired = 0;
    for (const reservation of overdue) {
      if (await this.changeStatus(reservation, "CANCELLED", "AVAILABLE", { paidAt: null })) {
        expired += 1;
      }
    }
    return expired;
  }

  confirm(reservation: Reservation) {
    return this.changeStatus(reservation, "CONFIRMED", "SOLD");
  }

  cancel(reservation: Reservation) {
    return this.changeStatus(reservation, "CANCELLED", "AVAILABLE");
  }

  private changeStatus(
    reservation: Reservation,
    status: ReservationStatus,
    offerStatus: OfferStatus,
    condition: Prisma.ReservationWhereInput = {},
  ) {
    return prisma.$transaction(async (tx) => {
      const { count } = await tx.reservation.updateMany({
        where: { ...condition, id: reservation.id, status: "PENDING" },
        data: { status },
      });
      if (count === 0) {
        return false;
      }

      await tx.offer.update({ where: { id: reservation.offerId }, data: { status: offerStatus } });
      return true;
    });
  }
}
