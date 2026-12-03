import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LoginForm } from "@/components/auth/login-form/LoginForm";
import { buildUser } from "@tests/factories";
import { router } from "@tests/mocks/navigation";
import { apiError, mockApi } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

async function submitCredentials(user: ReturnType<typeof renderWithProviders>["user"]) {
  await user.type(screen.getByPlaceholderText("E-mail"), "anna@example.com");
  await user.type(screen.getByPlaceholderText("Hasło"), "test-password");
  await user.click(screen.getByRole("button", { name: "Zaloguj się" }));
}

describe("LoginForm", () => {
  it("sends the credentials, loads the session and opens the search page", async () => {
    const login = mockApi("post", "/api/auth/login", { body: { user: buildUser() } });
    const { user } = renderWithProviders(<LoginForm />);
    const session = mockApi("get", "/api/users/me", { body: { user: buildUser() } });

    await submitCredentials(user);

    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/breedings"));
    expect(login[0].body).toEqual({ email: "anna@example.com", password: "test-password" });
    expect(session.length).toBeGreaterThan(0);
  });

  it("shows the reason returned by the API and stays on the form", async () => {
    mockApi("post", "/api/auth/login", {
      status: 401,
      body: apiError("INVALID_CREDENTIALS", "Nieprawidłowy e-mail lub hasło"),
    });
    const { user } = renderWithProviders(<LoginForm />);

    await submitCredentials(user);

    expect(await screen.findByText("Nieprawidłowy e-mail lub hasło")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Zaloguj się" })).toBeEnabled();
    expect(router.push).not.toHaveBeenCalled();
  });

  it("does not call the API when the fields are empty", async () => {
    const login = mockApi("post", "/api/auth/login");
    const { user } = renderWithProviders(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "Zaloguj się" }));

    expect(login).toHaveLength(0);
  });

  it("links to the registration page", () => {
    renderWithProviders(<LoginForm />);

    expect(screen.getByRole("link", { name: "Zarejestruj się" })).toHaveAttribute("href", "/register");
  });
});
