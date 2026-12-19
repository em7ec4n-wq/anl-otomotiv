"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  disabled?: boolean;
}

export function Pagination({ page, totalPages, onPageChange, disabled }: PaginationProps) {
  if (totalPages <= 1) return null;

  const getPages = (): (number | "dots")[] => {
    const pages: (number | "dots")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (page > 3) pages.push("dots");
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (page < totalPages - 2) pages.push("dots");
    pages.push(totalPages);
    return pages;
  };

  return (
    <nav
      aria-label="Sayfalama"
      className="mt-8 flex flex-wrap items-center justify-center gap-1.5"
    >
      <button
        type="button"
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#E4E4E7] bg-white px-3 text-xs font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Önceki</span>
      </button>

      {getPages().map((p, idx) =>
        p === "dots" ? (
          <span key={`dots-${idx}`} className="px-2 text-sm font-bold text-zinc-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            disabled={disabled}
            aria-current={p === page ? "page" : undefined}
            onClick={() => onPageChange(p)}
            className={`inline-flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-xs font-bold transition ${
              p === page
                ? "border-[#E50914] bg-[#E50914] text-white shadow-sm"
                : "border-[#E4E4E7] bg-white text-[#101114] hover:border-[#E50914] hover:text-[#E50914]"
            }`}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        disabled={disabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#E4E4E7] bg-white px-3 text-xs font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <span className="hidden sm:inline">Sonraki</span>
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
