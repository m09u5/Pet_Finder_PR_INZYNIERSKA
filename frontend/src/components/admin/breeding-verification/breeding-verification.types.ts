import type { BreedingWithOwner, VerificationStatus } from "@pet-finder/shared";
import type { VerificationDecision } from "@/components/admin/breeding-verification-card/breeding-verification-card.types";

export interface UseBreedingVerificationResult {
  status: VerificationStatus;
  page: number;
  totalPages: number;
  breedings: BreedingWithOwner[] | undefined;
  isLoading: boolean;
  setPage: (page: number) => void;
  setStatus: (status: VerificationStatus) => void;
  decide: (id: string, decision: VerificationDecision) => void;
}

export interface BreedingVerificationResponse {
  items: BreedingWithOwner[];
  total: number;
}
