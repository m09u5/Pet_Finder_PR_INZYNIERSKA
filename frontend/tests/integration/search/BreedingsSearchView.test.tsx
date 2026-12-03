import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BreedingsSearchView } from "@/components/breedings/breedings-search/BreedingsSearchView";
import { buildSearchResult } from "@tests/factories";
import { denyGeolocation, grantGeolocation } from "@tests/mocks/geolocation";
import { apiError, mockApi, type RecordedCall } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

function mockResults(items = [buildSearchResult()]) {
  return mockApi("get", "/api/breedings", { body: { items, total: items.length } });
}

function lastQuery(calls: RecordedCall[]) {
  return Object.fromEntries(calls.at(-1)!.url.searchParams);
}

describe("BreedingsSearchView", () => {
  it("lists breedings with their price range and address", async () => {
    mockResults();
    renderWithProviders(<BreedingsSearchView />, { route: "/breedings" });

    expect(await screen.findByRole("heading", { name: "Znaleźliśmy 1 hodowlę" })).toBeInTheDocument();
    const card = screen.getByRole("link", { name: /Leśny Kocur/ });
    expect(card).toHaveAttribute("href", "/breedings/breeding-1");
    expect(card).toHaveTextContent(/od 2\s?000 do 3\s?500 zł/);
    expect(card).toHaveTextContent("Wrocław, ul. Testowa 1");
  });

  it("starts with the criteria taken from the address bar", async () => {
    const search = mockResults();
    renderWithProviders(<BreedingsSearchView />, { route: "/breedings?q=ragdoll&sex=FEMALE&sort=price_asc" });

    await screen.findByRole("link", { name: /Leśny Kocur/ });

    expect(lastQuery(search)).toEqual({ q: "ragdoll", sex: "FEMALE", sort: "price_asc" });
    expect(screen.getByRole("searchbox", { name: "Szukaj" })).toHaveValue("ragdoll");
    expect(screen.getByLabelText("Płeć")).toHaveValue("FEMALE");
  });

  it("sends one request after the user stops typing", async () => {
    const search = mockResults();
    const { user } = renderWithProviders(<BreedingsSearchView />, { route: "/breedings" });
    await screen.findByRole("link", { name: /Leśny Kocur/ });

    await user.type(screen.getByLabelText("Rasa"), "Ragdoll");

    await waitFor(() => expect(lastQuery(search)).toEqual({ breed: "Ragdoll" }));
    expect(search).toHaveLength(2);
  });

  it("searches around the current position after choosing 'Blisko mnie'", async () => {
    grantGeolocation(51.11, 17.04);
    const search = mockResults([buildSearchResult({ distanceKm: 2.4 })]);
    const { user } = renderWithProviders(<BreedingsSearchView />, { route: "/breedings" });
    expect(screen.getByRole("option", { name: "Najbliższe" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Blisko mnie" }));

    await waitFor(() => expect(lastQuery(search)).toEqual({ lat: "51.11", lng: "17.04", radiusKm: "50" }));
    expect(screen.getByRole("option", { name: "Najbliższe" })).toBeEnabled();
    expect(await screen.findByText(/2 km od Ciebie/)).toBeInTheDocument();
  });

  it("tells the user when the location is not available", async () => {
    denyGeolocation();
    mockResults();
    const { user } = renderWithProviders(<BreedingsSearchView />, { route: "/breedings" });

    await user.click(screen.getByRole("button", { name: "Blisko mnie" }));

    expect(await screen.findByText("Nie udało się pobrać lokalizacji")).toBeInTheDocument();
  });

  it("clears every filter at once", async () => {
    const search = mockResults();
    const { user } = renderWithProviders(<BreedingsSearchView />, { route: "/breedings?q=kot&minPrice=100" });
    await screen.findByRole("link", { name: /Leśny Kocur/ });

    await user.click(screen.getByRole("button", { name: "Wyczyść filtry" }));

    await waitFor(() => expect(lastQuery(search)).toEqual({}));
    expect(screen.getByRole("searchbox", { name: "Szukaj" })).toHaveValue("");
    expect(screen.getByLabelText("Cena od")).toHaveValue(null);
  });

  it("informs that nothing matches", async () => {
    mockResults([]);
    renderWithProviders(<BreedingsSearchView />, { route: "/breedings" });

    expect(await screen.findByText("Brak hodowli z ofertami spełniającymi kryteria.")).toBeInTheDocument();
  });

  it("reports a failed request", async () => {
    mockApi("get", "/api/breedings", { status: 500, body: apiError("INTERNAL_ERROR", "Błąd serwera") });
    renderWithProviders(<BreedingsSearchView />, { route: "/breedings" });

    expect(await screen.findByText("Nie udało się pobrać hodowli.")).toBeInTheDocument();
  });
});
