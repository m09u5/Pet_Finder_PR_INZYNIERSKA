import { screen, waitFor } from "@testing-library/react";
import { ws } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { ConversationThread } from "@/components/chat/conversation-thread/ConversationThread";
import { buildConversation, buildMessage, buildUser } from "@tests/factories";
import { server } from "@tests/mocks/server";
import { apiError, mockApi, signInAs } from "@tests/utils/api";
import { renderWithProviders } from "@tests/utils/render";

const chatSocket = ws.link("ws://api.test/ws/chat");
const greeting = buildMessage();
const reply = buildMessage({ id: "message-2", senderId: "user-customer", content: "Czy Luna jest dostępna?" });

type SocketClient = Parameters<Parameters<typeof chatSocket.addEventListener>[1]>[0]["client"];

let connections: SocketClient[] = [];

function mockMessages(...threads: ReturnType<typeof buildMessage>[][]) {
  return mockApi(
    "get",
    "/api/conversations/conversation-1/messages",
    ...threads.map((messages) => ({ body: { messages, conversation: buildConversation() } })),
  );
}

function renderThread() {
  return renderWithProviders(<ConversationThread conversationId="conversation-1" />);
}

describe("ConversationThread", () => {
  beforeEach(() => {
    connections = [];
    signInAs(buildUser());
    server.use(chatSocket.addEventListener("connection", ({ client }) => void connections.push(client)));
  });

  it("shows the history and the other side of the conversation", async () => {
    mockMessages([greeting]);
    renderThread();

    expect(await screen.findByText("Dzień dobry!")).toBeInTheDocument();
    expect(screen.getByText("Leśny Kocur")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Strona hodowli Leśny Kocur" })).toHaveAttribute(
      "href",
      "/breedings/breeding-1",
    );
  });

  it("sends a trimmed message and clears the field", async () => {
    mockMessages([greeting], [greeting, reply]);
    const send = mockApi("post", "/api/conversations/conversation-1/messages", { status: 201 });
    const { user } = renderThread();
    const field = await screen.findByPlaceholderText("Napisz wiadomość...");

    await user.type(field, "  Czy Luna jest dostępna?  ");
    await user.click(screen.getByRole("button", { name: "Wyślij" }));

    expect(await screen.findByText("Czy Luna jest dostępna?")).toBeInTheDocument();
    expect(field).toHaveValue("");
    expect(send[0].body).toEqual({ content: "Czy Luna jest dostępna?" });
  });

  it("does not send a blank message", async () => {
    mockMessages([greeting]);
    const send = mockApi("post", "/api/conversations/conversation-1/messages");
    const { user } = renderThread();

    await user.type(await screen.findByPlaceholderText("Napisz wiadomość..."), "   ");
    await user.click(screen.getByRole("button", { name: "Wyślij" }));

    expect(send).toHaveLength(0);
  });

  it("refreshes the thread when the socket announces a new message", async () => {
    const incoming = buildMessage({ id: "message-3", content: "Zapraszam w sobotę." });
    mockMessages([greeting], [greeting, incoming]);
    renderThread();
    await screen.findByText("Dzień dobry!");
    await waitFor(() => expect(connections.length).toBeGreaterThan(0));

    connections.at(-1)!.send(JSON.stringify({ type: "message", message: incoming }));

    expect(await screen.findByText("Zapraszam w sobotę.")).toBeInTheDocument();
  });

  it("says when the conversation is not available", async () => {
    mockApi("get", "/api/conversations/conversation-1/messages", {
      status: 403,
      body: apiError("NOT_PARTICIPANT", "Brak dostępu"),
    });
    renderThread();

    expect(await screen.findByText("Nie znaleziono rozmowy.")).toBeInTheDocument();
  });
});
