import { http, HttpResponse, type JsonBodyType } from "msw";
import type { PublicUser } from "@pet-finder/shared";
import { server } from "@tests/mocks/server";

export type HttpMethod = "get" | "post" | "put" | "patch" | "delete";

export interface MockedResponse {
  status?: number;
  body?: JsonBodyType;
}

export interface RecordedCall {
  url: URL;
  body: unknown;
}

export function apiUrl(path: string) {
  return `http://api.test${path}`;
}

export function apiError(code: string, message: string, details?: Record<string, string[]>) {
  return { error: { code, message, details } };
}

async function readBody(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) return request.formData();
  const text = await request.text();
  return text ? JSON.parse(text) : null;
}

export function mockApi(method: HttpMethod, path: string, ...responses: MockedResponse[]) {
  const calls: RecordedCall[] = [];

  server.use(
    http[method](apiUrl(path), async ({ request }) => {
      const response = responses[Math.min(calls.length, responses.length - 1)] ?? {};
      calls.push({ url: new URL(request.url), body: await readBody(request.clone()) });
      if (response.status === 204) return new HttpResponse(null, { status: 204 });
      return HttpResponse.json(response.body ?? {}, { status: response.status ?? 200 });
    }),
  );

  return calls;
}

export function signInAs(user: PublicUser) {
  return mockApi("get", "/api/users/me", { body: { user } });
}
