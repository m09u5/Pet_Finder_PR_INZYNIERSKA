import clsx from "clsx";
import type { LabeledFieldProps } from "./labeled-field.types";

export function LabeledField({ label, className, children }: LabeledFieldProps) {
  return (
    <label className={clsx("flex flex-col gap-1.5 text-xs font-medium text-gray-600", className)}>
      {label}
      {children}
    </label>
  );
}
