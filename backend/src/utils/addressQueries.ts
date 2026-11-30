const STREET_PREFIX = /^\s*(ul\.|ul\s|ulica\s)\s*/i;

export function buildAddressQueries(street: string, city: string, postalCode: string) {
  const streetName = street.replace(STREET_PREFIX, "").trim();

  return [`${streetName}, ${postalCode} ${city}, Polska`, `${postalCode} ${city}, Polska`, `${city}, Polska`];
}
