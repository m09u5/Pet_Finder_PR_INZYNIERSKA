import { buttonClass, mutedTextClass } from "@/styles/theme";
import type { PaginationProps } from "./pagination.types";

export function Pagination({ page, totalPages, onPageChangeAction }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Strony" className="mt-4 flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => onPageChangeAction(page - 1)}
        disabled={page <= 1}
        className={buttonClass({ variant: "outline", size: "sm" })}
      >
        Poprzednia
      </button>
      <p className={mutedTextClass}>
        Strona {page} z {totalPages}
      </p>
      <button
        type="button"
        onClick={() => onPageChangeAction(page + 1)}
        disabled={page >= totalPages}
        className={buttonClass({ variant: "outline", size: "sm" })}
      >
        Następna
      </button>
    </nav>
  );
}
