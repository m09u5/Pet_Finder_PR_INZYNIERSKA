import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BreedingVerification } from "@/components/admin/breeding-verification/BreedingVerification";
import { buildBreedingWithOwner } from "@tests/factories";
import { mockApi, type RecordedCall } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

function mockList(...lists: ReturnType<typeof buildBreedingWithOwner>[][]) {
  return mockApi("get", "/api/admin/breedings", ...lists.map((items) => ({ body: { items, total: items.length } })));
}

function mockPages(...pages: { name: string; total: number }[]) {
  return mockApi(
    "get",
    "/api/admin/breedings",
    ...pages.map(({ name, total }) => ({ body: { items: [buildBreedingWithOwner({ name })], total } })),
  );
}

function lastQuery(calls: RecordedCall[]) {
  return Object.fromEntries(calls.at(-1)!.url.searchParams);
}

describe("BreedingVerification", () => {
  it("lists pending breedings with their owners", async () => {
    const list = mockList([buildBreedingWithOwner()]);
    renderWithProviders(<BreedingVerification />);

    expect(await screen.findByText("Leśny Kocur")).toBeInTheDocument();
    expect(screen.getByText("Jan Kowalski · jan@example.com")).toBeInTheDocument();
    expect(list[0].url.searchParams.get("status")).toBe("PENDING");
  });

  it.each([
    ["Zweryfikuj", "VERIFIED"],
    ["Odrzuć", "REJECTED"],
  ])("sends the decision after choosing '%s'", async (button, status) => {
    mockList([buildBreedingWithOwner()], []);
    const decide = mockApi("patch", "/api/admin/breedings/breeding-1/verification");
    const { user } = renderWithProviders(<BreedingVerification />);

    await user.click(await screen.findByRole("button", { name: button }));

    expect(await screen.findByText("Brak hodowli w tym statusie.")).toBeInTheDocument();
    expect(decide[0].body).toEqual({ status });
  });

  it("switches between statuses and hides the decisions for decided breedings", async () => {
    const list = mockList([], [buildBreedingWithOwner({ verificationStatus: "VERIFIED" })]);
    const { user } = renderWithProviders(<BreedingVerification />);
    await screen.findByText("Brak hodowli w tym statusie.");

    await user.click(screen.getByRole("button", { name: "Zweryfikowane" }));

    expect(await screen.findByText("Leśny Kocur")).toBeInTheDocument();
    expect(list.at(-1)!.url.searchParams.get("status")).toBe("VERIFIED");
    expect(screen.queryByRole("button", { name: "Zweryfikuj" })).not.toBeInTheDocument();
  });

  it("shows no page controls when everything fits on one page", async () => {
    mockList([buildBreedingWithOwner()]);
    renderWithProviders(<BreedingVerification />);

    await screen.findByText("Leśny Kocur");

    expect(screen.queryByRole("button", { name: "Następna" })).not.toBeInTheDocument();
  });

  it("moves between pages of a long list", async () => {
    const list = mockPages({ name: "Pierwsza", total: 25 }, { name: "Dwudziesta Pierwsza", total: 25 });
    const { user } = renderWithProviders(<BreedingVerification />);
    expect(await screen.findByText("Strona 1 z 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Poprzednia" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Następna" }));

    expect(await screen.findByText("Dwudziesta Pierwsza")).toBeInTheDocument();
    expect(screen.getByText("Strona 2 z 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Następna" })).toBeDisabled();
    expect(lastQuery(list)).toEqual({ status: "PENDING", page: "2", limit: "20" });
  });

  it("returns to the first page after changing the status", async () => {
    const list = mockPages(
      { name: "Pierwsza", total: 25 },
      { name: "Druga", total: 25 },
      { name: "Zatwierdzona", total: 1 },
    );
    const { user } = renderWithProviders(<BreedingVerification />);
    await user.click(await screen.findByRole("button", { name: "Następna" }));
    await screen.findByText("Druga");

    await user.click(screen.getByRole("button", { name: "Zweryfikowane" }));

    expect(await screen.findByText("Zatwierdzona")).toBeInTheDocument();
    expect(lastQuery(list)).toEqual({ status: "VERIFIED", page: "1", limit: "20" });
  });

  it("steps back when the last item of the last page is decided", async () => {
    const first = buildBreedingWithOwner({ id: "first", name: "Pierwsza" });
    const list = mockApi(
      "get",
      "/api/admin/breedings",
      { body: { items: [first], total: 21 } },
      { body: { items: [buildBreedingWithOwner({ name: "Ostatnia" })], total: 21 } },
      { body: { items: [], total: 20 } },
      { body: { items: [first], total: 20 } },
    );
    mockApi("patch", "/api/admin/breedings/breeding-1/verification");
    const { user } = renderWithProviders(<BreedingVerification />);
    await user.click(await screen.findByRole("button", { name: "Następna" }));
    await screen.findByText("Ostatnia");

    await user.click(screen.getByRole("button", { name: "Zweryfikuj" }));

    await waitFor(() => expect(lastQuery(list).page).toBe("1"));
    expect(await screen.findByText("Pierwsza")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("button", { name: "Następna" })).not.toBeInTheDocument());
  });
});
