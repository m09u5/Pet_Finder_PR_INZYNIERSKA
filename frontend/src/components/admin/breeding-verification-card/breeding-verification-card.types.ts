import type { BreedingWithOwner, VerificationStatus } from "@pet-finder/shared";

export type VerificationDecision = Exclude<VerificationStatus, "PENDING">;

export interface BreedingVerificationCardProps {
  breeding: BreedingWithOwner;
  onDecisionAction: (decision: VerificationDecision) => void;
}
