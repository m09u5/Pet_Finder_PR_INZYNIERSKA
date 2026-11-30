"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";
import { buttonClass, cardTitleClass, errorTextClass } from "@/styles/theme";
import type { ConfirmDialogProps } from "./confirm-dialog.types";

export function ConfirmDialog({
  open,
  title,
  confirmLabel,
  busy,
  error,
  onConfirmAction,
  onCancelAction,
  children,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onCancelAction();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl p-6 backdrop:bg-black/40"
    >
      <h2 className={cardTitleClass}>{title}</h2>
      <div className="mt-2 text-sm text-gray-600">{children}</div>
      {error && <p className={clsx(errorTextClass, "mt-3")}>{error}</p>}
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancelAction} disabled={busy} className={buttonClass({ variant: "outline" })}>
          Anuluj
        </button>
        <button type="button" onClick={onConfirmAction} disabled={busy} className={buttonClass({ variant: "danger" })}>
          {busy ? "Usuwanie..." : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
