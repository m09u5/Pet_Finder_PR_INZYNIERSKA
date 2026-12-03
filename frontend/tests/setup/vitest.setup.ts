import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, expect, vi } from "vitest";
import { server } from "@tests/mocks/server";
import { resetNavigation } from "@tests/mocks/navigation";
import { installBrowserPolyfills } from "./browser-polyfills";

vi.mock("next/navigation", () => import("@tests/mocks/navigation"));
vi.mock("leaflet", () => import("@tests/mocks/leaflet"));

const unhandledRequests: string[] = [];

beforeAll(async () => {
  await installBrowserPolyfills();
  server.listen({
    onUnhandledRequest: (request, print) => {
      unhandledRequests.push(`${request.method} ${request.url}`);
      print.error();
    },
  });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetNavigation();
  vi.unstubAllGlobals();
  expect(unhandledRequests.splice(0), "requests without a mock").toEqual([]);
});

afterAll(() => server.close());
