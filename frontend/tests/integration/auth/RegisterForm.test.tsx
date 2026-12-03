import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RegisterForm } from "@/components/auth/register-form/RegisterForm";
import { apiError, mockApi } from "@tests/utils/api";
import { imageFile } from "@tests/utils/files";
import { renderWithProviders } from "@tests/utils/render";

type User = ReturnType<typeof renderWithProviders>["user"];

async function fillPersonalData(user: User) {
  await user.type(screen.getByPlaceholderText("Imię"), "Anna");
  await user.type(screen.getByPlaceholderText("Nazwisko"), "Kowalska");
  await user.type(screen.getByPlaceholderText("E-mail"), "anna@example.com");
  await user.type(screen.getByPlaceholderText("Hasło (min. 8 znaków)"), "test-password");
}

async function fillBreedingData(user: User) {
  await user.click(screen.getByRole("button", { name: "Hodowca" }));
  await user.type(screen.getByPlaceholderText("Nazwa hodowli"), "Leśny Kocur");
  await user.type(screen.getByPlaceholderText("Ulica i numer"), "Testowa 1");
  await user.type(screen.getByPlaceholderText("Miasto"), "Wrocław");
  await user.type(screen.getByPlaceholderText("Kod pocztowy"), "50-001");
}

function submit(user: User) {
  return user.click(screen.getByRole("button", { name: "Zarejestruj się" }));
}

const expectedBreeding = { name: "Leśny Kocur", street: "Testowa 1", city: "Wrocław", postalCode: "50-001" };

describe("RegisterForm", () => {
  it("registers a customer without any breeding data", async () => {
    const register = mockApi("post", "/api/auth/register", { status: 201 });
    const { user } = renderWithProviders(<RegisterForm />);

    await fillPersonalData(user);
    await submit(user);

    expect(await screen.findByText(/Wysłaliśmy na Twój e-mail link potwierdzający/)).toBeInTheDocument();
    expect(register[0].body).toEqual({
      role: "CUSTOMER",
      email: "anna@example.com",
      password: "test-password",
      firstName: "Anna",
      lastName: "Kowalska",
    });
  });

  it("asks for breeding data only for the breeder account", async () => {
    const { user } = renderWithProviders(<RegisterForm />);
    expect(screen.queryByPlaceholderText("Nazwa hodowli")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Hodowca" }));

    expect(screen.getByPlaceholderText("Nazwa hodowli")).toBeRequired();
    expect(screen.getByRole("button", { name: "Hodowca" })).toHaveAttribute("aria-pressed", "true");
  });

  it("sends the breeding together with the account", async () => {
    const register = mockApi("post", "/api/auth/register", { status: 201 });
    const { user } = renderWithProviders(<RegisterForm />);

    await fillPersonalData(user);
    await fillBreedingData(user);
    await submit(user);

    await screen.findByRole("link", { name: "Przejdź do logowania" });
    expect(register[0].body).toMatchObject({ role: "BREEDER", breeding: expectedBreeding });
  });

  it("uploads the chosen logo as multipart data", async () => {
    const register = mockApi("post", "/api/auth/register", { status: 201 });
    const { user } = renderWithProviders(<RegisterForm />);

    await fillPersonalData(user);
    await fillBreedingData(user);
    await user.upload(screen.getByLabelText("Wybierz logo"), imageFile("logo.png", "image/png"));
    expect(screen.getByAltText("Wybrane logo hodowli")).toBeInTheDocument();
    await submit(user);

    await screen.findByRole("link", { name: "Przejdź do logowania" });
    const body = register[0].body as FormData;
    expect(JSON.parse(body.get("account") as string)).toMatchObject({ breeding: expectedBreeding });
    expect((body.get("logo") as File).name).toBe("logo.png");
  });

  it("rejects a logo that is not a supported image", async () => {
    const { user } = renderWithProviders(<RegisterForm />);
    await user.click(screen.getByRole("button", { name: "Hodowca" }));

    await userEvent
      .setup({ applyAccept: false })
      .upload(screen.getByLabelText("Wybierz logo"), imageFile("notes.pdf", "application/pdf"));

    expect(screen.getByText(/"notes.pdf" nie jest obsługiwanym obrazem/)).toBeInTheDocument();
    expect(screen.queryByAltText("Wybrane logo hodowli")).not.toBeInTheDocument();
  });

  it("shows field validation messages returned by the API", async () => {
    mockApi("post", "/api/auth/register", {
      status: 400,
      body: apiError("VALIDATION_ERROR", "Validation failed", {
        password: ["Hasło musi mieć co najmniej 8 znaków"],
      }),
    });
    const { user } = renderWithProviders(<RegisterForm />);

    await fillPersonalData(user);
    await submit(user);

    expect(await screen.findByText("Hasło musi mieć co najmniej 8 znaków")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("E-mail")).toHaveValue("anna@example.com");
  });
});
