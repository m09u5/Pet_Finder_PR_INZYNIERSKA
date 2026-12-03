import { vi } from "vitest";

export function grantGeolocation(latitude: number, longitude: number) {
  vi.stubGlobal("navigator", {
    ...navigator,
    userAgent: navigator.userAgent,
    clipboard: navigator.clipboard,
    geolocation: {
      getCurrentPosition: (onSuccess: PositionCallback) =>
        onSuccess({ coords: { latitude, longitude } } as GeolocationPosition),
    },
  });
}

export function denyGeolocation() {
  vi.stubGlobal("navigator", {
    ...navigator,
    userAgent: navigator.userAgent,
    clipboard: navigator.clipboard,
    geolocation: {
      getCurrentPosition: (_onSuccess: PositionCallback, onError: PositionErrorCallback) =>
        onError({ code: 1, message: "denied" } as GeolocationPositionError),
    },
  });
}
