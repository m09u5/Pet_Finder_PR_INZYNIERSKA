import { describe, expect, it } from "vitest";
import { parseNominatimResponse } from "../src/services/geocoding.service";
import { buildAddressQueries } from "../src/utils/addressQueries";

describe("parseNominatimResponse", () => {
  it("returns null for an empty result list", () => {
    expect(parseNominatimResponse([])).toBeNull();
  });

  it("parses the first result's lat/lon strings into numbers", () => {
    const result = parseNominatimResponse([{ lat: "51.1079", lon: "17.0385" }]);
    expect(result).toEqual({ latitude: 51.1079, longitude: 17.0385 });
  });

  it("returns null when the coordinates are not numeric", () => {
    expect(parseNominatimResponse([{ lat: "not-a-number", lon: "17.0385" }])).toBeNull();
  });
});

describe("buildAddressQueries", () => {
  it("tries the full address first, then the postal code, then the city", () => {
    expect(buildAddressQueries("Świdnicka 8", "Wrocław", "50-067")).toEqual([
      "Świdnicka 8, 50-067 Wrocław, Polska",
      "50-067 Wrocław, Polska",
      "Wrocław, Polska",
    ]);
  });

  it("removes the street prefix that the geocoder cannot read", () => {
    for (const street of ["ul. Świdnicka 8", "UL.Świdnicka 8", "ul Świdnicka 8", " ulica Świdnicka 8"]) {
      expect(buildAddressQueries(street, "Wrocław", "50-067")[0]).toBe("Świdnicka 8, 50-067 Wrocław, Polska");
    }
  });

  it("keeps other street names untouched", () => {
    for (const street of ["Uliczna 3", "al. Hallera 52", "pl. Grunwaldzki 22", "Ulanów 4"]) {
      expect(buildAddressQueries(street, "Wrocław", "50-067")[0]).toBe(`${street}, 50-067 Wrocław, Polska`);
    }
  });
});
