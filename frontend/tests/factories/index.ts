import type {
  BreedingWithOwner,
  PublicBreeding,
  PublicBreedingPage,
  PublicBreedingSearchResult,
  PublicConversation,
  PublicImage,
  PublicMessage,
  PublicOffer,
  PublicOfferDetails,
  PublicReservation,
  PublicUser,
} from "@pet-finder/shared";

const CREATED_AT = "2026-11-01T10:00:00.000Z";

export function buildUser(overrides: Partial<PublicUser> = {}): PublicUser {
  return {
    id: "user-customer",
    email: "anna@example.com",
    firstName: "Anna",
    lastName: "Kowalska",
    phone: null,
    role: "CUSTOMER",
    emailVerified: true,
    latitude: null,
    longitude: null,
    createdAt: CREATED_AT,
    ...overrides,
  };
}

export function buildBreeder(overrides: Partial<PublicUser> = {}) {
  return buildUser({ id: "user-breeder", email: "jan@example.com", firstName: "Jan", role: "BREEDER", ...overrides });
}

export function buildAdmin(overrides: Partial<PublicUser> = {}) {
  return buildUser({ id: "user-admin", email: "admin@example.com", firstName: "Ada", role: "ADMIN", ...overrides });
}

export function buildImage(overrides: Partial<PublicImage> = {}): PublicImage {
  return { id: "image-1", url: "/placeholder-pet.jpeg", ...overrides };
}

export function buildBreeding(overrides: Partial<PublicBreeding> = {}): PublicBreeding {
  return {
    id: "breeding-1",
    ownerId: "user-breeder",
    name: "Leśny Kocur",
    description: "Domowa hodowla kotów.",
    verificationStatus: "VERIFIED",
    street: "ul. Testowa 1",
    city: "Wrocław",
    postalCode: "50-001",
    logoUrl: null,
    latitude: 51.1,
    longitude: 17.03,
    createdAt: CREATED_AT,
    ...overrides,
  };
}

export function buildSearchResult(overrides: Partial<PublicBreedingSearchResult> = {}): PublicBreedingSearchResult {
  return {
    ...buildBreeding(),
    coverImage: buildImage(),
    minPrice: 2000,
    maxPrice: 3500,
    availableOffers: 2,
    distanceKm: null,
    ...overrides,
  };
}

export function buildOffer(overrides: Partial<PublicOffer> = {}): PublicOffer {
  return {
    id: "offer-1",
    breedingId: "breeding-1",
    name: "Luna",
    species: "cat",
    breed: "Ragdoll",
    sex: "FEMALE",
    birthDate: "2026-06-15T00:00:00.000Z",
    description: "Spokojna i towarzyska.",
    motherName: "Aurora",
    fatherName: null,
    price: 3500,
    status: "AVAILABLE",
    images: [buildImage({ id: "offer-image-1" })],
    createdAt: CREATED_AT,
    ...overrides,
  };
}

export function buildOfferDetails(overrides: Partial<PublicOfferDetails> = {}): PublicOfferDetails {
  return { ...buildOffer(), breeding: buildBreeding(), ...overrides };
}

export function buildBreedingPage(overrides: Partial<PublicBreedingPage> = {}): PublicBreedingPage {
  return {
    ...buildBreeding(),
    images: [buildImage({ id: "placeholder" })],
    offers: [buildOffer()],
    ...overrides,
  };
}

export function buildBreedingWithOwner(overrides: Partial<BreedingWithOwner> = {}): BreedingWithOwner {
  return {
    ...buildBreeding({ verificationStatus: "PENDING" }),
    owner: { id: "user-breeder", email: "jan@example.com", firstName: "Jan", lastName: "Kowalski" },
    ...overrides,
  };
}

export function buildReservation(overrides: Partial<PublicReservation> = {}): PublicReservation {
  return {
    id: "reservation-1",
    status: "PENDING",
    createdAt: CREATED_AT,
    pickupDate: null,
    paidAt: null,
    paymentDeadline: "2026-11-04T10:00:00.000Z",
    isExpired: false,
    depositAmount: 500,
    offer: { id: "offer-1", name: "Luna", species: "cat", breed: "Ragdoll", price: 3500 },
    breeding: {
      id: "breeding-1",
      name: "Leśny Kocur",
      street: "ul. Testowa 1",
      city: "Wrocław",
      postalCode: "50-001",
    },
    customer: { id: "user-customer", firstName: "Anna", lastName: "Kowalska", email: "anna@example.com" },
    ...overrides,
  };
}

export function buildMessage(overrides: Partial<PublicMessage> = {}): PublicMessage {
  return {
    id: "message-1",
    conversationId: "conversation-1",
    senderId: "user-breeder",
    content: "Dzień dobry!",
    createdAt: CREATED_AT,
    readAt: null,
    ...overrides,
  };
}

export function buildConversation(overrides: Partial<PublicConversation> = {}): PublicConversation {
  return {
    id: "conversation-1",
    breedingId: "breeding-1",
    breedingName: "Leśny Kocur",
    customerId: "user-customer",
    customerName: "Anna Kowalska",
    breederUserId: "user-breeder",
    createdAt: CREATED_AT,
    lastMessage: buildMessage(),
    ...overrides,
  };
}
