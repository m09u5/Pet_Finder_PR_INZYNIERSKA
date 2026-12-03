import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ConversationList } from "@/components/chat/conversation-list/ConversationList";
import { buildBreeder, buildConversation, buildUser } from "@tests/factories";
import { mockApi, signInAs } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

function mockConversations(conversations: ReturnType<typeof buildConversation>[]) {
  return mockApi("get", "/api/conversations", { body: { conversations } });
}

describe("ConversationList", () => {
  it("names a conversation after the breeding for the customer", async () => {
    signInAs(buildUser());
    mockConversations([buildConversation()]);
    renderWithProviders(<ConversationList />);

    const conversation = await screen.findByRole("link", { name: /Leśny Kocur/ });
    expect(conversation).toHaveAttribute("href", "/messages/conversation-1");
    expect(conversation).toHaveTextContent("Dzień dobry!");
    expect(screen.queryByText("Anna Kowalska")).not.toBeInTheDocument();
  });

  it("names a conversation after the customer for the breeder", async () => {
    signInAs(buildBreeder());
    mockConversations([buildConversation()]);
    renderWithProviders(<ConversationList />);

    expect(await screen.findByText("Anna Kowalska")).toBeInTheDocument();
    expect(screen.getByText("Leśny Kocur")).toBeInTheDocument();
  });

  it("shows an empty state", async () => {
    signInAs(buildUser());
    mockConversations([]);
    renderWithProviders(<ConversationList />);

    expect(await screen.findByText("Nie masz jeszcze żadnych rozmów.")).toBeInTheDocument();
  });
});
