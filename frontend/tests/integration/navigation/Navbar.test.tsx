import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Navbar } from "@/components/navbar/Navbar";
import { buildAdmin, buildBreeder, buildUser } from "@tests/factories";
import { router } from "@tests/mocks/navigation";
import { mockApi, signInAs } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

function linkNames() {
  return screen.getAllByRole("link").map((link) => link.textContent);
}

describe("Navbar", () => {
  it("invites a guest to sign in or become a breeder", async () => {
    renderWithProviders(<Navbar />);

    expect(await screen.findByRole("link", { name: "Logowanie/Rejestracja" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Zostań Hodowcą" })).toHaveAttribute("href", "/register");
    expect(screen.queryByRole("button", { name: "Wyloguj" })).not.toBeInTheDocument();
  });

  it.each([
    ["customer", buildUser(), ["Pet Finder", "Wiadomości", "Moje rezerwacje", "Moje konto"]],
    ["breeder", buildBreeder(), ["Pet Finder", "Wiadomości", "Rezerwacje", "Moje konto", "Moja hodowla"]],
    ["admin", buildAdmin(), ["Pet Finder", "Panel admina", "Moje konto"]],
  ])("shows the links of the %s account", async (_role, account, expected) => {
    signInAs(account);
    renderWithProviders(<Navbar />);

    await screen.findByRole("button", { name: "Wyloguj" });

    expect(linkNames()).toEqual(expected);
  });

  it("logs the user out", async () => {
    signInAs(buildUser());
    const logout = mockApi("post", "/api/auth/logout", { status: 204 });
    const { user } = renderWithProviders(<Navbar />);

    await user.click(await screen.findByRole("button", { name: "Wyloguj" }));

    expect(await screen.findByRole("link", { name: "Logowanie/Rejestracja" })).toBeInTheDocument();
    expect(logout).toHaveLength(1);
  });

  it("hides its search bar on the search page", () => {
    renderWithProviders(<Navbar />, { route: "/breedings" });

    expect(screen.queryByPlaceholderText("Szukaj pupila")).not.toBeInTheDocument();
  });

  it("opens the search page with the entered criteria", async () => {
    const { user } = renderWithProviders(<Navbar />);

    await user.type(screen.getByPlaceholderText("Szukaj pupila"), "ragdoll");
    await user.type(screen.getByPlaceholderText("Lokalizacja"), "Wrocław");
    await user.type(screen.getByPlaceholderText("Cena do"), "4000");
    await user.click(screen.getAllByRole("button", { name: "Szukaj" })[0]);

    await waitFor(() => expect(router.push).toHaveBeenCalledTimes(1));
    const url = new URL(router.push.mock.calls[0][0], "http://app.test");
    expect(url.pathname).toBe("/breedings");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      q: "ragdoll",
      locationText: "Wrocław",
      radiusKm: "50",
      maxPrice: "4000",
    });
  });
});
