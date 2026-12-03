import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProfileView } from "@/components/profile/profile-view/ProfileView";
import { buildAdmin, buildBreeder, buildBreedingPage, buildUser } from "@tests/factories";
import { router } from "@tests/mocks/navigation";
import { apiError, mockApi, signInAs } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

function renderProfile() {
  return renderWithProviders(<ProfileView />);
}

describe("ProfileView", () => {
  it("shows the account of a customer with the way to become a breeder", async () => {
    signInAs(buildUser());
    renderProfile();

    expect(await screen.findByRole("heading", { name: "Anna Kowalska" })).toBeInTheDocument();
    expect(screen.getByText("Klient")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Moje rezerwacje" })).toHaveAttribute("href", "/reservations");
    expect(screen.getByRole("button", { name: "Przejdź na konto dla hodowców" })).toBeInTheDocument();
  });

  it("shows the verification status of the breeder's breeding", async () => {
    signInAs(buildBreeder());
    mockApi("get", "/api/breedings/me", { body: { breeding: buildBreedingPage({ verificationStatus: "PENDING" }) } });
    renderProfile();

    expect(await screen.findByText("Czeka na weryfikację")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Przejdź do hodowli" })).toHaveAttribute("href", "/breeder/breeding");
    expect(screen.queryByRole("button", { name: "Przejdź na konto dla hodowców" })).not.toBeInTheDocument();
  });

  it("gives an administrator no activity or account removal", async () => {
    signInAs(buildAdmin());
    renderProfile();

    expect(await screen.findByText("Administrator")).toBeInTheDocument();
    expect(screen.queryByText("Twoja aktywność")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Usuń konto" })).not.toBeInTheDocument();
  });

  it("saves changed account data", async () => {
    mockApi(
      "get",
      "/api/users/me",
      { body: { user: buildUser() } },
      { body: { user: buildUser({ firstName: "Hanna", phone: "600700800" }) } },
    );
    const update = mockApi("patch", "/api/users/me");
    const { user } = renderProfile();

    await user.click(await screen.findByRole("button", { name: "Edytuj dane konta" }));
    await user.clear(screen.getByLabelText("Imię"));
    await user.type(screen.getByLabelText("Imię"), "Hanna");
    await user.type(screen.getByLabelText("Telefon (opcjonalnie)"), "600700800");
    await user.click(screen.getByRole("button", { name: "Zapisz zmiany" }));

    expect(await screen.findByRole("heading", { name: "Hanna Kowalska" })).toBeInTheDocument();
    expect(update[0].body).toEqual({ firstName: "Hanna", lastName: "Kowalska", phone: "600700800" });
  });

  it("creates a breeding and moves to it", async () => {
    signInAs(buildUser());
    const create = mockApi("post", "/api/users/me/breeding", { status: 201 });
    const { user } = renderProfile();

    await user.click(await screen.findByRole("button", { name: "Przejdź na konto dla hodowców" }));
    await user.type(screen.getByPlaceholderText("Nazwa hodowli"), "Nowa Hodowla");
    await user.type(screen.getByPlaceholderText("Ulica i numer"), "Testowa 2");
    await user.type(screen.getByPlaceholderText("Miasto"), "Wrocław");
    await user.type(screen.getByPlaceholderText("Kod pocztowy"), "50-002");
    await user.click(screen.getByRole("button", { name: "Załóż hodowlę" }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/breeder/breeding"));
    const body = create[0].body as FormData;
    expect(JSON.parse(body.get("breeding") as string)).toEqual({
      name: "Nowa Hodowla",
      street: "Testowa 2",
      city: "Wrocław",
      postalCode: "50-002",
    });
  });

  it("deletes the account only after a confirmation", async () => {
    signInAs(buildUser());
    const remove = mockApi("delete", "/api/users/me", { status: 204 });
    const { user } = renderProfile();

    await user.click(await screen.findByRole("button", { name: "Usuń konto" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Anuluj" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(remove).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: "Usuń konto" }));
    await user.click(screen.getByRole("button", { name: "Tak, usuń konto" }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
    expect(remove).toHaveLength(1);
  });

  it("explains why the account cannot be deleted", async () => {
    signInAs(buildUser());
    mockApi("delete", "/api/users/me", {
      status: 409,
      body: apiError("PENDING_RESERVATIONS", "Najpierw zakończ oczekujące rezerwacje"),
    });
    const { user } = renderProfile();

    await user.click(await screen.findByRole("button", { name: "Usuń konto" }));
    await user.click(screen.getByRole("button", { name: "Tak, usuń konto" }));

    expect(await screen.findByText("Najpierw zakończ oczekujące rezerwacje")).toBeInTheDocument();
    expect(router.replace).not.toHaveBeenCalled();
  });
});
