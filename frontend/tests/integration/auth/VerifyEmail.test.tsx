import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VerifyEmail } from "@/components/auth/verify-email/VerifyEmail";
import { apiError, mockApi } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

describe("VerifyEmail", () => {
  it("confirms the address with the token from the link", async () => {
    const verify = mockApi("get", "/api/auth/verify-email", { body: { message: "Adres e-mail potwierdzony" } });
    renderWithProviders(<VerifyEmail token="valid-token" />);

    expect(await screen.findByText("Adres e-mail potwierdzony")).toBeInTheDocument();
    expect(verify[0].url.searchParams.get("token")).toBe("valid-token");
    expect(screen.getByRole("link", { name: "Przejdź do logowania" })).toHaveAttribute("href", "/login");
  });

  it("explains why an expired link failed", async () => {
    mockApi("get", "/api/auth/verify-email", {
      status: 400,
      body: apiError("INVALID_TOKEN", "Link potwierdzający wygasł"),
    });
    renderWithProviders(<VerifyEmail token="expired-token" />);

    expect(await screen.findByText("Link potwierdzający wygasł")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Przejdź do logowania" })).toBeInTheDocument();
  });

  it("does not call the API when the token is missing", () => {
    const verify = mockApi("get", "/api/auth/verify-email");
    renderWithProviders(<VerifyEmail token="" />);

    expect(screen.getByText("Link potwierdzający jest niekompletny.")).toBeInTheDocument();
    expect(verify).toHaveLength(0);
  });
});
