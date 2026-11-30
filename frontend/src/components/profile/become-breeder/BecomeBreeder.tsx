"use client";

import clsx from "clsx";
import { BreederFields } from "@/components/auth/breeder-fields/BreederFields";
import { LogoPicker } from "@/components/auth/logo-picker/LogoPicker";
import { buttonClass, cardClass, cardTitleClass, errorTextClass, mutedTextClass } from "@/styles/theme";
import { useBecomeBreeder } from "./useBecomeBreeder";

export function BecomeBreeder() {
  const controller = useBecomeBreeder();

  return (
    <section className={cardClass}>
      <h2 className={clsx(cardTitleClass, "mb-1")}>Konto dla hodowców</h2>
      <p className={mutedTextClass}>
        Załóż hodowlę, aby dodawać oferty. Przed publikacją hodowlę musi zweryfikować administrator.
      </p>

      {controller.isOpen ? (
        <form onSubmit={controller.submit} className="mt-4 flex flex-col gap-3">
          <BreederFields form={controller.form} onChangeAction={controller.setField} />
          <LogoPicker logo={controller.logo} onSelectAction={controller.selectLogo} onRemoveAction={controller.removeLogo} />
          {controller.error && <p className={errorTextClass}>{controller.error}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={controller.saving} className={buttonClass()}>
              {controller.saving ? "Zakładanie..." : "Załóż hodowlę"}
            </button>
            <button
              type="button"
              onClick={controller.cancel}
              disabled={controller.saving}
              className={buttonClass({ variant: "outline" })}
            >
              Anuluj
            </button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={controller.open} className={buttonClass({ className: "mt-4" })}>
          Przejdź na konto dla hodowców
        </button>
      )}
    </section>
  );
}
