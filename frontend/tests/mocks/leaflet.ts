import { vi } from "vitest";

const layer = { addTo: () => layer };

export const map = vi.fn(() => ({ remove: () => undefined }));
export const tileLayer = vi.fn(() => layer);
export const marker = vi.fn(() => layer);
export const divIcon = vi.fn(() => ({}));
