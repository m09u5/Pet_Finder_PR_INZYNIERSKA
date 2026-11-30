import type { User } from "@prisma/client";
import { ConflictError, ForbiddenError } from "../AppError";

export function assertDeletable(user: User) {
  if (user.role === "ADMIN") {
    throw new ForbiddenError("Konta administratora nie można usunąć", "ADMIN_ACCOUNT");
  }
}

export function assertNoPendingReservations(pendingCount: number) {
  if (pendingCount > 0) {
    throw new ConflictError(
      "Najpierw zakończ lub anuluj aktywne rezerwacje powiązane z tym kontem",
      "PENDING_RESERVATIONS",
    );
  }
}
