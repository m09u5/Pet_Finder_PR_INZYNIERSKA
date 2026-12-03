import type { VerificationStatus } from "@pet-finder/shared";
import type { ToggleOption } from "@/components/ui/toggle-group/toggle-group.types";

export const PAGE_SIZE = 20;

export const STATUS_OPTIONS: ToggleOption<VerificationStatus>[] = [
  { value: "PENDING", label: "Oczekujące" },
  { value: "VERIFIED", label: "Zweryfikowane" },
  { value: "REJECTED", label: "Odrzucone" },
];
