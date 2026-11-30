"use client";

import clsx from "clsx";
import type { AnimalSex } from "@pet-finder/shared";
import { ParameterTile } from "@/components/offers/parameter-tile/ParameterTile";
import { buttonClass, errorTextClass, inlineInputClass, whiteBoxClass } from "@/styles/theme";
import type { OfferDetailsEditorProps } from "./offer-details-editor.types";

const tileInputClass = clsx(inlineInputClass, "w-full min-w-0 sm:w-28");

export function OfferDetailsEditor({
  form,
  error,
  saving,
  submitLabel,
  onChangeAction,
  onSubmitAction,
  onCancelAction,
}: OfferDetailsEditorProps) {
  return (
    <form
      className="flex-1 min-w-0 flex flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmitAction();
      }}
    >
      <div className="flex">
        <div className="max-w-full bg-gray-200 rounded-2xl px-10 py-3">
          <input
            aria-label="Imię zwierzęcia"
            placeholder="Imię"
            size={Math.max(form.name.length, 6)}
            value={form.name}
            onChange={(event) => onChangeAction("name", event.target.value)}
            className={clsx(inlineInputClass, "max-w-full text-2xl")}
            required
          />
        </div>
      </div>

      <div className={clsx(whiteBoxClass, "flex-1 flex flex-col gap-4 text-sm")}>
        <textarea
          aria-label="Opis zwierzęcia"
          placeholder="Opis zwierzęcia"
          rows={2}
          value={form.description}
          onChange={(event) => onChangeAction("description", event.target.value)}
          className={clsx(inlineInputClass, "w-full resize-y")}
        />

        <dl className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          <ParameterTile label="Gatunek">
            <input
              aria-label="Gatunek"
              placeholder="np. kot"
              value={form.species}
              onChange={(event) => onChangeAction("species", event.target.value)}
              className={tileInputClass}
              required
            />
          </ParameterTile>
          <ParameterTile label="Rasa">
            <input
              aria-label="Rasa"
              placeholder="np. Ragdoll"
              value={form.breed}
              onChange={(event) => onChangeAction("breed", event.target.value)}
              className={tileInputClass}
              required
            />
          </ParameterTile>
          <ParameterTile label="Płeć">
            <select
              aria-label="Płeć"
              value={form.sex}
              onChange={(event) => onChangeAction("sex", event.target.value as AnimalSex)}
              className={tileInputClass}
            >
              <option value="FEMALE">Samica</option>
              <option value="MALE">Samiec</option>
            </select>
          </ParameterTile>
          <ParameterTile label="Data urodzenia">
            <input
              type="date"
              aria-label="Data urodzenia"
              value={form.birthDate}
              onChange={(event) => onChangeAction("birthDate", event.target.value)}
              className={clsx(inlineInputClass, "w-full min-w-0 sm:w-32")}
              required
            />
          </ParameterTile>
          <ParameterTile label="Matka">
            <input
              aria-label="Imię matki"
              placeholder="nie podano"
              maxLength={100}
              value={form.motherName}
              onChange={(event) => onChangeAction("motherName", event.target.value)}
              className={tileInputClass}
            />
          </ParameterTile>
          <ParameterTile label="Ojciec">
            <input
              aria-label="Imię ojca"
              placeholder="nie podano"
              maxLength={100}
              value={form.fatherName}
              onChange={(event) => onChangeAction("fatherName", event.target.value)}
              className={tileInputClass}
            />
          </ParameterTile>
        </dl>

        {error && <p className={errorTextClass}>{error}</p>}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-baseline gap-1 text-xl">
            <input
              type="number"
              min="1"
              step="any"
              aria-label="Cena"
              placeholder="Cena"
              value={form.price}
              onChange={(event) => onChangeAction("price", event.target.value)}
              className={clsx(inlineInputClass, "w-28")}
              required
            />
            zł
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className={buttonClass({ size: "sm" })}>
              {saving ? "Zapisywanie..." : submitLabel}
            </button>
            <button
              type="button"
              onClick={onCancelAction}
              disabled={saving}
              className={buttonClass({ variant: "outline", size: "sm" })}
            >
              Anuluj
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
