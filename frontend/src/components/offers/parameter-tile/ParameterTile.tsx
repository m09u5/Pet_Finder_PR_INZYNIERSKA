import type { ParameterTileProps } from "./parameter-tile.types";

export function ParameterTile({ label, children }: ParameterTileProps) {
  return (
    <div className="min-w-0 sm:min-w-28 rounded-lg bg-[#f2f4f5] px-3 py-2">
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="text-sm font-medium text-gray-900 break-words">{children}</dd>
    </div>
  );
}
