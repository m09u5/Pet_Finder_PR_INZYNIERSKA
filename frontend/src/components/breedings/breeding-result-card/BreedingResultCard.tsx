import Link from "next/link";
import Image from "next/image";
import { PinIcon } from "@/components/ui/icons/PinIcon";
import { formatDistance } from "@/lib/formatDistance";
import type { BreedingResultCardProps } from "./breeding-result-card.types";
import { getPriceRangeText } from "./breeding-result-card.utils";

export function BreedingResultCard({ breeding }: BreedingResultCardProps) {
  return (
    <Link
      href={`/breedings/${breeding.id}`}
      className="flex flex-col sm:flex-row bg-white border border-gray-200 rounded-xl overflow-hidden transition-shadow hover:shadow-md"
    >
      <div className="relative w-full h-48 sm:w-60 sm:h-40 shrink-0 bg-gray-100">
        <Image
          src={breeding.coverImage.url}
          alt={breeding.name}
          fill
          sizes="(max-width: 640px) 100vw, 240px"
          className="object-cover"
        />
      </div>
      <div className="flex-1 min-w-0 p-4 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
          <h2 className="text-lg font-semibold text-gray-900 break-words">{breeding.name}</h2>
          <p className="text-lg font-semibold text-gray-900 whitespace-nowrap">
            {getPriceRangeText(breeding.minPrice, breeding.maxPrice)}
          </p>
        </div>
        <p className="mt-auto flex items-center gap-1.5 text-sm text-gray-500">
          <PinIcon />
          {breeding.city}, {breeding.street}
          {breeding.distanceKm !== null && ` · ${formatDistance(breeding.distanceKm)}`}
        </p>
      </div>
    </Link>
  );
}
