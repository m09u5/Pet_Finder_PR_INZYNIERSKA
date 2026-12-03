import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthGate } from "@/components/auth/auth-gate/AuthGate";
import { buildBreeder, buildUser } from "@tests/factories";
import { signInAs } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

function renderBreederOnly() {
  return renderWithProviders(
    <AuthGate requiredRole="BREEDER" message="Tylko dla hodowców.">
      <p>Panel hodowcy</p>
    </AuthGate>,
  );
}

describe("AuthGate", () => {
  it("shows the message to a guest", async () => {
    renderBreederOnly();

    expect(await screen.findByText("Tylko dla hodowców.")).toBeInTheDocument();
    expect(screen.queryByText("Panel hodowcy")).not.toBeInTheDocument();
  });

  it("blocks an account with a different role", async () => {
    const session = signInAs(buildUser());
    renderBreederOnly();

    await waitFor(() => expect(session).toHaveLength(1));
    expect(await screen.findByText("Tylko dla hodowców.")).toBeInTheDocument();
  });

  it("renders the content for the required role", async () => {
    signInAs(buildBreeder());
    renderBreederOnly();

    expect(await screen.findByText("Panel hodowcy")).toBeInTheDocument();
  });
});
