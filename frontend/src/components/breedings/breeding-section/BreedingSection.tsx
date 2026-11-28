"use client";

import { BreedingCard } from "@/components/breedings/breeding-card/BreedingCard";
import type { BreedingSectionProps } from "./breeding-section.types";
import { useBreedingSection } from "./useBreedingSection";

export function BreedingSection({ title, queryKey, path, enabled = true, getOverlayTextAction }: BreedingSectionProps) {
  const breedings = useBreedingSection(queryKey, path, enabled);
  if (breedings.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        <div className="mt-1 h-0.5 w-16 bg-emerald-600 rounded" />
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {breedings.map((breeding) => (
          <BreedingCard key={breeding.id} breeding={breeding} overlayText={getOverlayTextAction(breeding)} />
        ))}
      </div>
    </section>
  );
}
