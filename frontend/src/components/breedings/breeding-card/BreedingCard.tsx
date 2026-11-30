import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import type { BreedingCardProps } from "./breeding-card.types";

export function BreedingCard({ breeding, overlayText, size = "regular" }: BreedingCardProps) {
  const isLarge = size === "large";

  return (
    <Link
      href={`/breedings/${breeding.id}`}
      className={clsx(
        "relative block h-56 shrink-0 rounded-xl overflow-hidden bg-gray-100",
        isLarge ? "w-72 sm:w-[22.5rem]" : "w-56",
      )}
    >
      <Image
        src={breeding.coverImage.url}
        alt={breeding.name}
        fill
        sizes={isLarge ? "(min-width: 640px) 360px, 288px" : "224px"}
        className="object-cover"
      />
      <span className="absolute top-3 left-3 max-w-[calc(100%-1.5rem)] truncate bg-white text-gray-900 text-xs font-medium px-4 py-1.5 rounded-md">
        {breeding.name}
      </span>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent px-4 pb-3 pt-10">
        <p className={clsx("text-white font-semibold", isLarge ? "text-lg" : "text-sm")}>{overlayText}</p>
      </div>
    </Link>
  );
}
