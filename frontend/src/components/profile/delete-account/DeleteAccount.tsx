"use client";

import clsx from "clsx";
import { ConfirmDialog } from "@/components/ui/confirm-dialog/ConfirmDialog";
import { buttonClass, cardClass, cardTitleClass, mutedTextClass } from "@/styles/theme";
import type { DeleteAccountProps } from "./delete-account.types";
import { useDeleteAccount } from "./useDeleteAccount";

export function DeleteAccount({ role }: DeleteAccountProps) {
  const controller = useDeleteAccount();
  const consequences =
    role === "BREEDER"
      ? "Usuniemy Twoje konto, hodowlę, wszystkie oferty, zdjęcia, rezerwacje i rozmowy."
      : "Usuniemy Twoje konto, historię rezerwacji i rozmowy.";

  return (
    <section className={clsx(cardClass, "flex flex-wrap items-center justify-between gap-4")}>
      <div>
        <h2 className={cardTitleClass}>Usuwanie konta</h2>
        <p className={mutedTextClass}>Tej operacji nie można cofnąć.</p>
      </div>
      <button type="button" onClick={controller.askForConfirmation} className={buttonClass({ variant: "danger" })}>
        Usuń konto
      </button>

      <ConfirmDialog
        open={controller.isConfirming}
        title="Czy na pewno chcesz usunąć konto?"
        confirmLabel="Tak, usuń konto"
        busy={controller.deleting}
        error={controller.error}
        onConfirmAction={controller.confirm}
        onCancelAction={controller.cancel}
      >
        {consequences} Tej operacji nie można cofnąć.
      </ConfirmDialog>
    </section>
  );
}
