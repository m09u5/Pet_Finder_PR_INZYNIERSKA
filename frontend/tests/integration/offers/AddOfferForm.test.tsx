import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AddOfferForm } from "@/components/offers/form/add-offer-form/AddOfferForm";
import { apiError, mockApi } from "@tests/utils/api";
import { imageFile } from "@tests/utils/files";
import { renderWithProviders } from "@tests/utils/render";

async function openAndFill() {
  const view = renderWithProviders(<AddOfferForm />);
  const { user } = view;

  await user.click(screen.getByRole("button", { name: "Dodaj ofertę" }));
  await user.type(screen.getByLabelText("Imię zwierzęcia"), "Milo");
  await user.type(screen.getByLabelText("Gatunek"), "kot");
  await user.type(screen.getByLabelText("Rasa"), "Ragdoll");
  await user.selectOptions(screen.getByLabelText("Płeć"), "MALE");
  await user.type(screen.getByLabelText("Data urodzenia"), "2026-07-01");
  await user.type(screen.getByLabelText("Cena"), "2900");

  return view;
}

function save(user: ReturnType<typeof renderWithProviders>["user"]) {
  return user.click(screen.getByRole("button", { name: "Dodaj ofertę" }));
}

describe("AddOfferForm", () => {
  it("requires at least one photo", async () => {
    const create = mockApi("post", "/api/offers");
    const { user } = await openAndFill();

    await save(user);

    expect(screen.getByText("Dodaj co najmniej jedno zdjęcie zwierzęcia")).toBeInTheDocument();
    expect(create).toHaveLength(0);
  });

  it("sends the offer with its photos and closes the form", async () => {
    const create = mockApi("post", "/api/offers", { status: 201 });
    const { user } = await openAndFill();

    await user.upload(screen.getByLabelText("Dodaj zdjęcia"), [imageFile("one.jpg"), imageFile("two.jpg")]);
    await save(user);

    await waitFor(() => expect(screen.queryByLabelText("Imię zwierzęcia")).not.toBeInTheDocument());
    const body = create[0].body as FormData;
    expect(JSON.parse(body.get("offer") as string)).toMatchObject({
      name: "Milo",
      species: "kot",
      sex: "MALE",
      birthDate: "2026-07-01",
      price: 2900,
    });
    expect((body.getAll("images") as File[]).map((file) => file.name)).toEqual(["one.jpg", "two.jpg"]);
  });

  it("lets the breeder remove a chosen photo before saving", async () => {
    const { user } = await openAndFill();

    await user.upload(screen.getByLabelText("Dodaj zdjęcia"), imageFile());
    await user.click(screen.getByRole("button", { name: "Usuń zdjęcie" }));

    expect(screen.queryByAltText("Wybrane zdjęcie zwierzęcia")).not.toBeInTheDocument();
  });

  it("keeps the entered data when the API rejects the offer", async () => {
    mockApi("post", "/api/offers", {
      status: 400,
      body: apiError("SPECIES_MISMATCH", "Hodowla może mieć oferty tylko jednego gatunku"),
    });
    const { user } = await openAndFill();

    await user.upload(screen.getByLabelText("Dodaj zdjęcia"), imageFile());
    await save(user);

    expect(await screen.findByText("Hodowla może mieć oferty tylko jednego gatunku")).toBeInTheDocument();
    expect(screen.getByLabelText("Imię zwierzęcia")).toHaveValue("Milo");
  });
});
