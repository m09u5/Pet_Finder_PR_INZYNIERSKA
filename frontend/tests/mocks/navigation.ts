import { vi } from "vitest";

export const router = {
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  prefetch: vi.fn(),
};

let pathname = "/";
let searchParams = new URLSearchParams();

export function setLocation(path: string) {
  const url = new URL(path, "http://app.test");
  pathname = url.pathname;
  searchParams = url.searchParams;
}

export function resetNavigation() {
  setLocation("/");
}

export const useRouter = () => router;
export const usePathname = () => pathname;
export const useSearchParams = () => searchParams;
