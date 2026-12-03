import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CustomerReservations } from "@/components/reservations/customer-reservations/CustomerReservations";
import { buildReservation } from "@tests/factories";
import { apiError, mockApi } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

function mockMine(...lists: ReturnType<typeof buildReservation>[][]) {
  return mockApi("get", "/api/reservations/mine", ...lists.map((reservations) => ({ body: { reservations } })));
}

describe("CustomerReservations", () => {
  it("offers payment for unpaid reservations and details for the others", async () => {
    mockMine([
      buildReservation(),
      buildReservation({ id: "reservation-2", status: "CONFIRMED", paidAt: "2026-11-02T10:00:00.000Z" }),
    ]);
    renderWithProviders(<CustomerReservations />);

    expect(await screen.findByRole("link", { name: "Opłać" })).toHaveAttribute("href", "/reservations/reservation-1");
    expect(screen.getByRole("link", { name: "Szczegóły" })).toHaveAttribute("href", "/reservations/reservation-2");
    expect(screen.getByText("Potwierdzona")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Anuluj" })).toHaveLength(1);
  });

  it("cancels a pending reservation and refreshes the list", async () => {
    const list = mockMine([buildReservation()], [buildReservation({ status: "CANCELLED" })]);
    const cancel = mockApi("patch", "/api/reservations/reservation-1/cancel");
    const { user } = renderWithProviders(<CustomerReservations />);

    await user.click(await screen.findByRole("button", { name: "Anuluj" }));

    expect(await screen.findByText("Anulowana")).toBeInTheDocument();
    expect(cancel).toHaveLength(1);
    expect(list).toHaveLength(2);
  });

  it("reports a failed cancellation", async () => {
    mockMine([buildReservation()]);
    mockApi("patch", "/api/reservations/reservation-1/cancel", {
      status: 500,
      body: apiError("INTERNAL_ERROR", "Błąd"),
    });
    const { user } = renderWithProviders(<CustomerReservations />);

    await user.click(await screen.findByRole("button", { name: "Anuluj" }));

    expect(await screen.findByText("Nie udało się anulować rezerwacji")).toBeInTheDocument();
  });

  it("shows an empty state", async () => {
    const list = mockMine([]);
    renderWithProviders(<CustomerReservations />);

    await waitFor(() => expect(list).toHaveLength(1));
    expect(await screen.findByText("Nie masz jeszcze żadnych rezerwacji.")).toBeInTheDocument();
  });
});
