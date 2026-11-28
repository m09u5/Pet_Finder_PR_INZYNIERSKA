import type { BreedingWithOwner, VerificationStatus } from "@pet-finder/shared";
import type { VerificationDecision } from "@/components/admin/breeding-verification-card/breeding-verification-card.types";

export interface UseBreedingVerificationResult {
  status: VerificationStatus;
  breedings: BreedingWithOwner[] | undefined;
  isLoading: boolean;
  setStatus: (status: VerificationStatus) => void;
  decide: (id: string, decision: VerificationDecision) => void;
}
