import Image from "next/image";
import { ALLOWED_IMAGE_TYPES } from "@pet-finder/shared";
import { buttonClass, mutedTextClass } from "@/styles/theme";
import type { LogoPickerProps } from "./logo-picker.types";

export function LogoPicker({ logo, onSelectAction, onRemoveAction }: LogoPickerProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative w-20 h-20 shrink-0 rounded-2xl overflow-hidden bg-gray-100">
        {logo && <Image src={logo.previewUrl} alt="Wybrane logo hodowli" fill unoptimized className="object-cover" />}
      </div>
      <div className="flex flex-col items-start gap-2">
        <p className={mutedTextClass}>Logo hodowli (opcjonalnie, możesz dodać je później)</p>
        {logo ? (
          <button type="button" onClick={onRemoveAction} className={buttonClass({ variant: "outline", size: "sm" })}>
            Usuń logo
          </button>
        ) : (
          <label className={buttonClass({ variant: "outline", size: "sm", className: "cursor-pointer" })}>
            Wybierz logo
            <input
              type="file"
              accept={ALLOWED_IMAGE_TYPES.join(",")}
              className="sr-only"
              onChange={(event) => {
                onSelectAction(Array.from(event.target.files ?? []));
                event.target.value = "";
              }}
            />
          </label>
        )}
      </div>
    </div>
  );
}
