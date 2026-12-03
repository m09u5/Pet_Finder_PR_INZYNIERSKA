import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OfferPage } from "@/components/offers/offer-page/OfferPage";
import { buildBreeder, buildOfferDetails, buildReservation, buildUser } from "@tests/factories";
import { router } from "@tests/mocks/navigation";
import { apiError, mockApi, signInAs } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

function mockOffer(...offers: ReturnType<typeof buildOfferDetails>[]) {
  return mockApi("get", "/api/offers/offer-1", ...offers.map((offer) => ({ body: { offer } })));
}

function renderPage() {
  return renderWithProviders(<OfferPage offerId="offer-1" />);
}

describe("OfferPage", () => {
  it("shows the animal parameters with Polish labels", async () => {
    mockOffer(buildOfferDetails());
    renderPage();

    expect(await screen.findByRole("heading", { name: "Luna" })).toBeInTheDocument();
    const parameters = screen.getAllByRole("term").map((term) => term.textContent);
    const values = screen.getAllByRole("definition").map((value) => value.textContent);
    expect(parameters).toEqual(["Gatunek", "Rasa", "Płeć", "Data urodzenia", "Matka"]);
    expect(values).toEqual(["Kot", "Ragdoll", "Samica", expect.stringContaining("2026"), "Aurora"]);
    expect(screen.getByText("3500 zł")).toBeInTheDocument();
  });

  it("asks a guest to sign in before reserving", async () => {
    mockOffer(buildOfferDetails());
    renderPage();

    expect(await screen.findByText("Zaloguj się, aby zarezerwować lub napisać do hodowcy.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Zarezerwuj" })).not.toBeInTheDocument();
  });

  it("reserves the animal and opens the reservation", async () => {
    signInAs(buildUser());
    mockOffer(buildOfferDetails());
    const reserve = mockApi("post", "/api/reservations", { status: 201, body: { reservation: buildReservation() } });
    const { user } = renderPage();

    await user.click(await screen.findByRole("button", { name: "Zarezerwuj" }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/reservations/reservation-1"));
    expect(reserve[0].body).toEqual({ offerId: "offer-1" });
  });

  it("shows the reason and refreshes the offer when someone else was faster", async () => {
    signInAs(buildUser());
    mockOffer(buildOfferDetails(), buildOfferDetails({ status: "RESERVED" }));
    mockApi("post", "/api/reservations", {
      status: 409,
      body: apiError("OFFER_NOT_AVAILABLE", "To zwierzę jest już zarezerwowane"),
    });
    const { user } = renderPage();

    await user.click(await screen.findByRole("button", { name: "Zarezerwuj" }));

    expect(await screen.findByText("Rezerwacja w toku")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Zarezerwuj" })).not.toBeInTheDocument();
    expect(router.push).not.toHaveBeenCalled();
  });

  it("lets the owner edit the offer in place", async () => {
    signInAs(buildBreeder());
    mockOffer(buildOfferDetails(), buildOfferDetails({ name: "Bella", price: 3200 }));
    const update = mockApi("put", "/api/offers/offer-1");
    const { user } = renderPage();

    await user.click(await screen.findByRole("button", { name: "Edytuj: Luna" }));
    await user.clear(screen.getByLabelText("Imię zwierzęcia"));
    await user.type(screen.getByLabelText("Imię zwierzęcia"), "Bella");
    await user.clear(screen.getByLabelText("Cena"));
    await user.type(screen.getByLabelText("Cena"), "3200");
    await user.click(screen.getByRole("button", { name: "Zapisz zmiany" }));

    expect(await screen.findByRole("heading", { name: "Bella" })).toBeInTheDocument();
    expect(update[0].body).toMatchObject({ name: "Bella", price: 3200, birthDate: "2026-06-15", breed: "Ragdoll" });
  });

  it("discards the changes after cancelling the edit", async () => {
    signInAs(buildBreeder());
    mockOffer(buildOfferDetails());
    const { user } = renderPage();

    await user.click(await screen.findByRole("button", { name: "Edytuj: Luna" }));
    await user.type(screen.getByLabelText("Imię zwierzęcia"), " zmiana");
    await user.click(screen.getByRole("button", { name: "Anuluj" }));
    await user.click(screen.getByRole("button", { name: "Edytuj: Luna" }));

    expect(screen.getByLabelText("Imię zwierzęcia")).toHaveValue("Luna");
  });

  it("does not let the owner remove the last photo", async () => {
    signInAs(buildBreeder());
    mockOffer(buildOfferDetails());
    renderPage();

    await screen.findByRole("button", { name: "Edytuj: Luna" });

    expect(screen.getByLabelText("Dodaj zdjęcia")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Usuń zdjęcie" })).not.toBeInTheDocument();
  });

  it("says when the offer does not exist", async () => {
    mockApi("get", "/api/offers/offer-1", { status: 404, body: apiError("OFFER_NOT_FOUND", "Brak oferty") });
    renderPage();

    expect(await screen.findByText("Nie znaleziono oferty.")).toBeInTheDocument();
  });
});
