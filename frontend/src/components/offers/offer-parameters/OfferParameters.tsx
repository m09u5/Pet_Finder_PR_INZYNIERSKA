import { ParameterTile } from "@/components/offers/parameter-tile/ParameterTile";
import { getOfferParameters } from "./offer-parameters.utils";
import type { OfferParametersProps } from "./offer-parameters.types";

export function OfferParameters({ offer }: OfferParametersProps) {
  return (
    <dl className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
      {getOfferParameters(offer).map((parameter) => (
        <ParameterTile key={parameter.label} label={parameter.label}>
          {parameter.value}
        </ParameterTile>
      ))}
    </dl>
  );
}
