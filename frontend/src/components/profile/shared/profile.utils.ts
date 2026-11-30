import type { UserRole, VerificationStatus } from "@pet-finder/shared";

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  CUSTOMER: "Klient",
  BREEDER: "Hodowca",
  ADMIN: "Administrator",
};

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  PENDING: "Czeka na weryfikację",
  VERIFIED: "Zweryfikowana",
  REJECTED: "Odrzucona",
};
