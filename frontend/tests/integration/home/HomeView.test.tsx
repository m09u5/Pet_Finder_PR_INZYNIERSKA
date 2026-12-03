import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { HomeView } from "@/components/home/home-view/HomeView";
import { buildSearchResult } from "@tests/factories";
import { denyGeolocation, grantGeolocation } from "@tests/mocks/geolocation";
import { server } from "@tests/mocks/server";
import { apiUrl } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

const resultsBySort: Record<string, ReturnType<typeof buildSearchResult>> = {
  distance: buildSearchResult({ id: "near", name: "Bliska Hodowla", distanceKm: 0.4 }),
  newest: buildSearchResult({ id: "new", name: "Nowa Hodowla", minPrice: 1800 }),
  price_asc: buildSearchResult({ id: "cheap", name: "Tania Hodowla", minPrice: 900 }),
};

function mockSections() {
  server.use(
    http.get(apiUrl("/api/breedings"), ({ request }) => {
      const sort = new URL(request.url).searchParams.get("sort")!;
      return HttpResponse.json({ items: [resultsBySort[sort]], total: 1 });
    }),
  );
}

describe("HomeView", () => {
  it("shows the nearest breedings with the distance when the location is shared", async () => {
    grantGeolocation(51.11, 17.04);
    mockSections();
    renderWithProviders(<HomeView />);

    expect(await screen.findByRole("heading", { name: "Najbliżej ciebie" })).toBeInTheDocument();
    expect(screen.getByText("mniej niż 1 km od Ciebie")).toBeInTheDocument();
  });

  it("shows starting prices and skips the nearest section without a location", async () => {
    denyGeolocation();
    mockSections();
    renderWithProviders(<HomeView />);

    expect(await screen.findByText("już od 1800 zł")).toBeInTheDocument();
    expect(await screen.findByText("już od 900 zł")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Hodowle z nowymi ofertami" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Sprawdź również" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Najbliżej ciebie" })).not.toBeInTheDocument();
  });
});
