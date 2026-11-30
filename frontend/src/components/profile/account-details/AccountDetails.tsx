"use client";

import clsx from "clsx";
import type { ProfileSectionProps } from "@/components/profile/shared/profile.types";
import { IconButton } from "@/components/ui/icon-button/IconButton";
import { PencilIcon } from "@/components/ui/icons/PencilIcon";
import { LabeledField } from "@/components/ui/labeled-field/LabeledField";
import {
  boxedFieldClass,
  buttonClass,
  cardClass,
  cardTitleClass,
  detailRowClass,
  errorTextClass,
} from "@/styles/theme";
import { useEditProfile } from "./useEditProfile";

export function AccountDetails({ user }: ProfileSectionProps) {
  const controller = useEditProfile(user);

  return (
    <section className={cardClass}>
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className={cardTitleClass}>Dane konta</h2>
        {!controller.isEditing && (
          <IconButton label="Edytuj dane konta" onClickAction={controller.startEditing}>
            <PencilIcon />
          </IconButton>
        )}
      </div>

      {controller.isEditing ? (
        <form onSubmit={controller.submit} className="grid sm:grid-cols-2 gap-4">
          <LabeledField label="Imię">
            <input
              className={boxedFieldClass}
              value={controller.form.firstName}
              onChange={(event) => controller.setField("firstName", event.target.value)}
              required
            />
          </LabeledField>
          <LabeledField label="Nazwisko">
            <input
              className={boxedFieldClass}
              value={controller.form.lastName}
              onChange={(event) => controller.setField("lastName", event.target.value)}
              required
            />
          </LabeledField>
          <LabeledField label="Telefon (opcjonalnie)">
            <input
              type="tel"
              className={boxedFieldClass}
              value={controller.form.phone}
              onChange={(event) => controller.setField("phone", event.target.value)}
            />
          </LabeledField>
          {controller.error && <p className={clsx(errorTextClass, "sm:col-span-2")}>{controller.error}</p>}
          <div className="sm:col-span-2 flex gap-2">
            <button type="submit" disabled={controller.saving} className={buttonClass()}>
              {controller.saving ? "Zapisywanie..." : "Zapisz zmiany"}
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
        <dl className="text-sm">
          <div className={detailRowClass}>
            <dt className="text-gray-500">Imię i nazwisko</dt>
            <dd className="text-right break-words">
              {user.firstName} {user.lastName}
            </dd>
          </div>
          <div className={detailRowClass}>
            <dt className="text-gray-500">E-mail</dt>
            <dd className="text-right break-all">{user.email}</dd>
          </div>
          <div className={detailRowClass}>
            <dt className="text-gray-500">Telefon</dt>
            <dd className="text-right">{user.phone ?? "nie podano"}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
