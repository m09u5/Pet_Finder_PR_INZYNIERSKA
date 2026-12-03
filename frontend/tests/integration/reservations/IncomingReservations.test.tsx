import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IncomingReservations } from "@/components/reservations/incoming-reservations/IncomingReservations";
import { buildReservation } from "@tests/factories";
import { mockApi } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

const paid = buildReservation({ paidAt: "2026-11-02T10:00:00.000Z", pickupDate: "2026-12-10" });

function mockIncoming(...lists: ReturnType<typeof buildReservation>[][]) {
  return mockApi("get", "/api/reservations/incoming", ...lists.map((reservations) => ({ body: { reservations } })));
}

describe("IncomingReservations", () => {
  it("does not allow confirming before the customer pays", async () => {
    mockIncoming([buildReservation()]);
    renderWithProviders(<IncomingReservations />);

    expect(await screen.findByText("Zatwierdzisz po opłaceniu przez klienta")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Zatwierdź" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Odrzuć" })).toBeEnabled();
    expect(screen.getByText("Anna Kowalska · anna@example.com")).toBeInTheDocument();
  });

  it("confirms a paid reservation", async () => {
    mockIncoming([paid], [{ ...paid, status: "CONFIRMED" }]);
    const confirm = mockApi("patch", "/api/reservations/reservation-1/confirm");
    const { user } = renderWithProviders(<IncomingReservations />);

    expect(await screen.findByText("Zaliczka: 500 zł")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Zatwierdź" }));

    expect(await screen.findByText("Potwierdzona")).toBeInTheDocument();
    expect(confirm).toHaveLength(1);
  });

  it("rejects a reservation", async () => {
    mockIncoming([paid], [{ ...paid, status: "CANCELLED" }]);
    const cancel = mockApi("patch", "/api/reservations/reservation-1/cancel");
    const { user } = renderWithProviders(<IncomingReservations />);

    await user.click(await screen.findByRole("button", { name: "Odrzuć" }));

    expect(await screen.findByText("Anulowana")).toBeInTheDocument();
    expect(cancel).toHaveLength(1);
  });
});
