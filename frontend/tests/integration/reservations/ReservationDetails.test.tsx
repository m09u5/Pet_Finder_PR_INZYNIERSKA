import { fireEvent, screen } from "@testing-library/react";
import { getPickupDateRange } from "@pet-finder/shared";
import { describe, expect, it } from "vitest";
import { ReservationDetails } from "@/components/reservations/reservation-details/ReservationDetails";
import { buildReservation } from "@tests/factories";
import { apiError, mockApi } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

const unpaid = buildReservation();

function mockReservation(...reservations: ReturnType<typeof buildReservation>[]) {
  return mockApi(
    "get",
    "/api/reservations/reservation-1",
    ...reservations.map((reservation) => ({ body: { reservation } })),
  );
}

function renderDetails() {
  return renderWithProviders(<ReservationDetails reservationId="reservation-1" />);
}

describe("ReservationDetails", () => {
  it("summarises an unpaid reservation", async () => {
    mockReservation(unpaid);
    renderDetails();

    expect(await screen.findByText("Nieopłacona")).toBeInTheDocument();
    expect(screen.getByText(/Kot, Ragdoll/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Opłać wstępną rezerwację · 500 zł/ })).toBeInTheDocument();
    expect(screen.getByText(/3\s?000 zł/)).toBeInTheDocument();
  });

  it("limits the pickup date to the allowed range", async () => {
    mockReservation(unpaid);
    renderDetails();

    const pickup = await screen.findByLabelText("Na kiedy planujesz odbiór?");

    expect(pickup).toHaveAttribute("min", getPickupDateRange().min);
    expect(pickup).toHaveAttribute("max", getPickupDateRange().max);
    expect(pickup).toBeRequired();
  });

  it("pays the deposit and moves to waiting for the breeder", async () => {
    const pickupDate = getPickupDateRange().max;
    mockReservation(unpaid, buildReservation({ paidAt: "2026-11-02T10:00:00.000Z", pickupDate }));
    const pay = mockApi("patch", "/api/reservations/reservation-1/pay");
    const { user } = renderDetails();

    fireEvent.change(await screen.findByLabelText("Na kiedy planujesz odbiór?"), { target: { value: pickupDate } });
    await user.click(screen.getByRole("button", { name: /Opłać wstępną rezerwację/ }));

    expect(await screen.findByText("Czeka na zatwierdzenie")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Opłać wstępną rezerwację/ })).not.toBeInTheDocument();
    expect(pay[0].body).toEqual({ pickupDate });
  });

  it("shows why the payment was rejected", async () => {
    mockReservation(unpaid);
    mockApi("patch", "/api/reservations/reservation-1/pay", {
      status: 409,
      body: apiError("RESERVATION_EXPIRED", "Termin płatności minął"),
    });
    const { user } = renderDetails();

    fireEvent.change(await screen.findByLabelText("Na kiedy planujesz odbiór?"), {
      target: { value: getPickupDateRange().min },
    });
    await user.click(screen.getByRole("button", { name: /Opłać wstępną rezerwację/ }));

    expect(await screen.findByText("Termin płatności minął")).toBeInTheDocument();
  });

  it("cancels the reservation", async () => {
    mockReservation(unpaid, buildReservation({ status: "CANCELLED" }));
    const cancel = mockApi("patch", "/api/reservations/reservation-1/cancel");
    const { user } = renderDetails();

    await user.click(await screen.findByRole("button", { name: "Anuluj rezerwację" }));

    expect(await screen.findByText("Anulowana")).toBeInTheDocument();
    expect(cancel).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Anuluj rezerwację" })).not.toBeInTheDocument();
  });

  it("explains that an expired reservation freed the animal", async () => {
    mockReservation(buildReservation({ status: "CANCELLED", isExpired: true }));
    renderDetails();

    expect(await screen.findByText("Wygasła")).toBeInTheDocument();
    expect(screen.getByText(/Zwierzę wróciło do puli dostępnych/)).toBeInTheDocument();
  });
});
