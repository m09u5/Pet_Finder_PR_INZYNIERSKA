"use client";

import { BreedingCard } from "@/components/breedings/breeding-card/BreedingCard";
import type { BreedingSectionProps } from "./breeding-section.types";
import { useBreedingSection } from "./useBreedingSection";

export function BreedingSection({
  title,
  queryKey,
  path,
  enabled = true,
  size,
  getOverlayTextAction,
}: BreedingSectionProps) {
  const breedings = useBreedingSection(queryKey, path, enabled);
  if (breedings.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="mb-5 border-b border-gray-200">
        <h2 className="-mb-px inline-block min-w-60 border-b-2 border-emerald-500 pb-3 text-lg font-semibold text-gray-600">
          {title}
        </h2>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {breedings.map((breeding) => (
          <BreedingCard
            key={breeding.id}
            breeding={breeding}
            overlayText={getOverlayTextAction(breeding)}
            size={size}
          />
        ))}
      </div>
    </section>
  );
}
