import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BreedingPage } from "@/components/breedings/breeding-page/BreedingPage";
import { buildBreeder, buildBreedingPage, buildUser } from "@tests/factories";
import * as leaflet from "@tests/mocks/leaflet";
import { router } from "@tests/mocks/navigation";
import { apiError, mockApi, signInAs } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

function mockBreeding(...pages: ReturnType<typeof buildBreedingPage>[]) {
  return mockApi("get", "/api/breedings/breeding-1", ...pages.map((breeding) => ({ body: { breeding } })));
}

function renderPage() {
  return renderWithProviders(<BreedingPage breedingId="breeding-1" />);
}

describe("BreedingPage", () => {
  it("presents the breeding and its offers to a guest without editing controls", async () => {
    mockBreeding(buildBreedingPage());
    renderPage();

    expect(await screen.findByRole("heading", { name: "Leśny Kocur" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "nasze kotki" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Zobacz ofertę" })).toHaveAttribute("href", "/offers/offer-1");
    expect(screen.queryByRole("button", { name: /Edytuj/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Dodaj ofertę" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Napisz do hodowcy" })).not.toBeInTheDocument();
  });

  it("draws a map at the breeding coordinates", async () => {
    mockBreeding(buildBreedingPage());
    renderPage();

    expect(await screen.findByRole("region", { name: "Mapa z lokalizacją hodowli Leśny Kocur" })).toBeInTheDocument();
    await waitFor(() =>
      expect(leaflet.map).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ center: [51.1, 17.03] })),
    );
  });

  it("leaves the map out when the address has no coordinates", async () => {
    mockBreeding(buildBreedingPage({ latitude: null, longitude: null }));
    renderPage();

    await screen.findByRole("heading", { name: "Leśny Kocur" });

    expect(screen.queryByRole("region", { name: /Mapa/ })).not.toBeInTheDocument();
  });

  it("lets a customer start a conversation with the breeder", async () => {
    signInAs(buildUser());
    mockBreeding(buildBreedingPage());
    const start = mockApi("post", "/api/conversations", { body: { conversation: { id: "conversation-9" } } });
    const { user } = renderPage();

    await user.click(await screen.findByRole("button", { name: "Napisz do hodowcy" }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/messages/conversation-9"));
    expect(start[0].body).toEqual({ breedingId: "breeding-1" });
  });

  it("lets the owner change the description", async () => {
    signInAs(buildBreeder());
    const page = mockBreeding(buildBreedingPage(), buildBreedingPage({ description: "Nowy opis." }));
    const update = mockApi("patch", "/api/breedings/me");
    const { user } = renderPage();

    await user.click(await screen.findByRole("button", { name: "Edytuj opis hodowli" }));
    await user.clear(screen.getByPlaceholderText("Opis hodowli"));
    await user.type(screen.getByPlaceholderText("Opis hodowli"), "Nowy opis.");
    await user.click(screen.getByRole("button", { name: "Zapisz opis" }));

    expect(await screen.findByText("Nowy opis.")).toBeInTheDocument();
    expect(screen.queryByPlaceholderText("Opis hodowli")).not.toBeInTheDocument();
    expect(update[0].body).toEqual({ description: "Nowy opis." });
    expect(page).toHaveLength(2);
  });

  it("blocks publishing until the breeding is verified", async () => {
    signInAs(buildBreeder());
    mockBreeding(buildBreedingPage({ verificationStatus: "PENDING", offers: [] }));
    renderPage();

    expect(await screen.findByText("Zdjęcia i oferty dodasz po zweryfikowaniu hodowli.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Dodaj ofertę" })).not.toBeInTheDocument();
  });

  it("says when the breeding does not exist", async () => {
    mockApi("get", "/api/breedings/breeding-1", {
      status: 404,
      body: apiError("BREEDING_NOT_FOUND", "Nie znaleziono hodowli"),
    });
    renderPage();

    expect(await screen.findByText("Nie znaleziono hodowli.")).toBeInTheDocument();
  });
});
