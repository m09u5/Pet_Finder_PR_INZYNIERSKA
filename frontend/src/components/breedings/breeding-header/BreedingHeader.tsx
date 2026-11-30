import clsx from "clsx";
import { BreedingDescription } from "@/components/breedings/breeding-description/BreedingDescription";
import { BreedingLocationMap } from "@/components/breedings/breeding-location-map/BreedingLocationMap";
import { BreedingLogo } from "@/components/breedings/breeding-logo/BreedingLogo";
import { whiteBoxClass } from "@/styles/theme";
import type { BreedingHeaderProps } from "./breeding-header.types";

export function BreedingHeader({ breeding, editable }: BreedingHeaderProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-5">
        <BreedingLogo logoUrl={breeding.logoUrl} breedingName={breeding.name} editable={editable} />
        <div className="min-w-0 pt-8">
          <h1 className="text-2xl break-words">{breeding.name}</h1>
          {breeding.verificationStatus === "VERIFIED" && (
            <span className="inline-block mt-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
              Zweryfikowana hodowla
            </span>
          )}
        </div>
      </div>

      <address className={clsx(whiteBoxClass, "not-italic text-xl")}>
        {breeding.city},
        <br />
        {breeding.street}
      </address>

      {breeding.latitude !== null && breeding.longitude !== null && (
        <BreedingLocationMap latitude={breeding.latitude} longitude={breeding.longitude} label={breeding.name} />
      )}

      <BreedingDescription description={breeding.description} editable={editable} />
    </div>
  );
}
