"use client";

import type { BreedingsSex } from "@/components/breedings/breedings-search/breedings-search.types";
import { LabeledField } from "@/components/ui/labeled-field/LabeledField";
import { boxedFieldClass, cardClass, cardTitleClass } from "@/styles/theme";
import type { BreedingsFilterPanelProps } from "./breedings-filter-panel.types";

export function BreedingsFilterPanel({ filters, onChangeAction, onResetAction }: BreedingsFilterPanelProps) {
  return (
    <section className={cardClass}>
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className={cardTitleClass}>Filtry</h2>
        <button type="button" onClick={onResetAction} className="text-xs font-medium text-gray-600 hover:text-gray-900">
          Wyczyść filtry
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <LabeledField label="Gatunek">
          <input
            type="text"
            placeholder="np. kot"
            className={boxedFieldClass}
            value={filters.species}
            onChange={(event) => onChangeAction("species", event.target.value)}
          />
        </LabeledField>

        <LabeledField label="Rasa">
          <input
            type="text"
            placeholder="np. Ragdoll"
            className={boxedFieldClass}
            value={filters.breed}
            onChange={(event) => onChangeAction("breed", event.target.value)}
          />
        </LabeledField>

        <LabeledField label="Płeć">
          <select
            className={boxedFieldClass}
            value={filters.sex}
            onChange={(event) => onChangeAction("sex", event.target.value as BreedingsSex)}
          >
            <option value="">Wszystkie</option>
            <option value="MALE">Samiec</option>
            <option value="FEMALE">Samica</option>
          </select>
        </LabeledField>

        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-xs font-medium text-gray-600 mb-1.5">Cena (zł)</legend>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              aria-label="Cena od"
              placeholder="Od"
              className={boxedFieldClass}
              value={filters.minPrice}
              onChange={(event) => onChangeAction("minPrice", event.target.value)}
            />
            <input
              type="number"
              min="0"
              aria-label="Cena do"
              placeholder="Do"
              className={boxedFieldClass}
              value={filters.maxPrice}
              onChange={(event) => onChangeAction("maxPrice", event.target.value)}
            />
          </div>
        </fieldset>
      </div>
    </section>
  );
}
