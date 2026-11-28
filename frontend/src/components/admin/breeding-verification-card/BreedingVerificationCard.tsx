import { buttonClass, listCardClass, mutedTextClass } from "@/styles/theme";
import type { BreedingVerificationCardProps } from "./breeding-verification-card.types";

export function BreedingVerificationCard({ breeding, onDecisionAction }: BreedingVerificationCardProps) {
  return (
    <div className={listCardClass}>
      <div>
        <p className="font-medium">{breeding.name}</p>
        <p className={mutedTextClass}>
          {breeding.owner.firstName} {breeding.owner.lastName} · {breeding.owner.email}
        </p>
      </div>
      {breeding.verificationStatus === "PENDING" && (
        <div className="flex gap-2">
          <button type="button" onClick={() => onDecisionAction("VERIFIED")} className={buttonClass({ size: "sm" })}>
            Zweryfikuj
          </button>
          <button
            type="button"
            onClick={() => onDecisionAction("REJECTED")}
            className={buttonClass({ variant: "danger", size: "sm" })}
          >
            Odrzuć
          </button>
        </div>
      )}
    </div>
  );
}
