import Link from "next/link";
import Image from "next/image";
import { STATIC_BREEDER_RATING } from "@/lib/staticRating";
import type { BreedingResultCardProps } from "./breeding-result-card.types";
import { getAvailableOffersText } from "./breeding-result-card.utils";

export function BreedingResultCard({ breeding }: BreedingResultCardProps) {
  return (
    <Link
      href={`/breedings/${breeding.id}`}
      className="border border-gray-200 rounded-xl overflow-hidden block hover:shadow"
    >
      <div className="relative w-full h-40 bg-gray-100">
        <Image
          src={breeding.coverImage.url}
          alt={breeding.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
          className="object-cover"
        />
      </div>
      <div className="p-3">
        <p className="text-sm text-gray-500 mb-1">
          ★ {STATIC_BREEDER_RATING} · {breeding.city}
          {breeding.distanceKm !== null && ` · ${breeding.distanceKm.toFixed(0)} km od Ciebie`}
        </p>
        <p className="font-medium">{breeding.name}</p>
        <p className="text-sm text-gray-500">
          {getAvailableOffersText(breeding.availableOffers)} · od {breeding.minPrice} zł
        </p>
      </div>
    </Link>
  );
}
