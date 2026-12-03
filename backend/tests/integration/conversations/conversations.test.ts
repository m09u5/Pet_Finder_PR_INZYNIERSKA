import { createServer } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { prisma } from "../../../src/config/prisma";
import { signAccessToken } from "../../../src/utils/jwt";
import { setupChatWebSocket } from "../../../src/websocket/chat.ws";
import { app, cleanUp, createBreeder, createCustomer } from "../../helpers/accounts";

afterAll(cleanUp);

describe("POST /api/conversations", () => {
  it("returns 403 for a BREEDER trying to start a conversation", async () => {
    const breeder = await createBreeder("self-start");
    const response = await breeder.agent.post("/api/conversations").send({ breedingId: breeder.breeding.id });
    expect(response.status).toBe(403);
  });

  it("creates a conversation for a customer and a breeding", async () => {
    const breeder = await createBreeder("create");
    const customer = await createCustomer("create");

    const response = await customer.agent.post("/api/conversations").send({ breedingId: breeder.breeding.id });

    expect(response.status).toBe(201);
    expect(response.body.conversation.breedingId).toBe(breeder.breeding.id);
    expect(response.body.conversation.breederUserId).toBe(breeder.user.id);
  });

  it("returns the same conversation when called twice for the same breeding and customer", async () => {
    const breeder = await createBreeder("idempotent");
    const customer = await createCustomer("idempotent");

    const first = await customer.agent.post("/api/conversations").send({ breedingId: breeder.breeding.id });
    const second = await customer.agent.post("/api/conversations").send({ breedingId: breeder.breeding.id });

    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    expect(second.body.conversation.id).toBe(first.body.conversation.id);
    const count = await prisma.conversation.count({ where: { id: first.body.conversation.id } });
    expect(count).toBe(1);
  });

  it("returns 404 for a non-existent breeding", async () => {
    const customer = await createCustomer("missing-breeding");
    const response = await customer.agent
      .post("/api/conversations")
      .send({ breedingId: "00000000-0000-0000-0000-000000000000" });
    expect(response.status).toBe(404);
  });
});

describe("GET /api/conversations", () => {
  it("lists the same conversation for both the customer and the breeder", async () => {
    const breeder = await createBreeder("list");
    const customer = await createCustomer("list");
    const created = await customer.agent.post("/api/conversations").send({ breedingId: breeder.breeding.id });

    const customerList = await customer.agent.get("/api/conversations");
    const breederList = await breeder.agent.get("/api/conversations");

    expect(customerList.body.conversations.map((c: { id: string }) => c.id)).toContain(created.body.conversation.id);
    expect(breederList.body.conversations.map((c: { id: string }) => c.id)).toContain(created.body.conversation.id);
  });
});

describe("POST /api/conversations/:id/messages and GET /:id/messages", () => {
  it("returns 403 for a user who isn't a participant", async () => {
    const breeder = await createBreeder("intruder-target");
    const customer = await createCustomer("intruder-target");
    const created = await customer.agent.post("/api/conversations").send({ breedingId: breeder.breeding.id });

    const intruder = await createCustomer("intruder");
    const response = await intruder.agent
      .post(`/api/conversations/${created.body.conversation.id}/messages`)
      .send({ content: "hej" });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("NOT_PARTICIPANT");
  });

  it("persists a message sent by either participant and returns it in history", async () => {
    const breeder = await createBreeder("history");
    const customer = await createCustomer("history");
    const created = await customer.agent.post("/api/conversations").send({ breedingId: breeder.breeding.id });
    const conversationId = created.body.conversation.id;

    await customer.agent.post(`/api/conversations/${conversationId}/messages`).send({ content: "Cześć, jest dostępna?" });
    await breeder.agent.post(`/api/conversations/${conversationId}/messages`).send({ content: "Tak, zapraszam!" });

    const history = await customer.agent.get(`/api/conversations/${conversationId}/messages`);
    expect(history.status).toBe(200);
    expect(history.body.messages).toHaveLength(2);
    expect(history.body.messages[0].content).toBe("Cześć, jest dostępna?");
    expect(history.body.messages[1].content).toBe("Tak, zapraszam!");
  });

  it("marks the other participant's messages as read when the recipient fetches history", async () => {
    const breeder = await createBreeder("read-receipt");
    const customer = await createCustomer("read-receipt");
    const created = await customer.agent.post("/api/conversations").send({ breedingId: breeder.breeding.id });
    const conversationId = created.body.conversation.id;

    await customer.agent.post(`/api/conversations/${conversationId}/messages`).send({ content: "hej" });
    await breeder.agent.get(`/api/conversations/${conversationId}/messages`);

    const message = await prisma.message.findFirst({ where: { conversationId } });
    expect(message?.readAt).not.toBeNull();
  });
});

describe("WebSocket live delivery", () => {
  let server: ReturnType<typeof createServer>;
  let baseWsUrl: string;

  beforeAll(async () => {
    server = createServer(app);
    setupChatWebSocket(server);
    await new Promise<void>((resolve) => {
      server.listen(0, () => resolve());
    });
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    baseWsUrl = `ws://127.0.0.1:${port}/ws/chat`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("pushes a REST-sent message to the other participant's open socket in real time", async () => {
    const breeder = await createBreeder("ws-push");
    const customer = await createCustomer("ws-push");
    const created = await customer.agent.post("/api/conversations").send({ breedingId: breeder.breeding.id });
    const conversationId = created.body.conversation.id;

    const breederToken = signAccessToken({ sub: breeder.user.id, role: "BREEDER", email: breeder.email });
    const socket = new WebSocket(baseWsUrl, { headers: { Cookie: `access_token=${breederToken}` } });

    await new Promise<void>((resolve, reject) => {
      socket.once("open", () => resolve());
      socket.once("error", reject);
    });

    const messagePromise = new Promise<{ type: string; message: { content: string; conversationId: string } }>(
      (resolve) => {
        socket.once("message", (data) => resolve(JSON.parse(data.toString())));
      },
    );

    await customer.agent.post(`/api/conversations/${conversationId}/messages`).send({ content: "Na żywo!" });

    const received = await messagePromise;
    expect(received.type).toBe("message");
    expect(received.message.conversationId).toBe(conversationId);
    expect(received.message.content).toBe("Na żywo!");

    socket.close();
  });

  it("rejects a connection without a valid access token", async () => {
    const socket = new WebSocket(baseWsUrl);
    const closeCode = await new Promise<number>((resolve) => {
      socket.once("close", (code) => resolve(code));
    });
    expect(closeCode).toBe(4001);
  });
});
