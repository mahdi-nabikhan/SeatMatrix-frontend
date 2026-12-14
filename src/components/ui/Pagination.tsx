import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalCount: number;
  pageSize?: number;
  hasNext: boolean;
  hasPrevious: boolean;
  onPageChange: (page: number) => void;
  isFetching?: boolean;
}

export function Pagination({
  currentPage,
  totalCount,
  pageSize = 3,
  hasNext,
  hasPrevious,
  onPageChange,
  isFetching = false,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  if (totalPages <= 1) return null;

  return (
    <div className="mt-6 flex items-center justify-center gap-3">
      <button
        type="button"
        disabled={!hasPrevious || isFetching}
        onClick={() => onPageChange(currentPage - 1)}
        className="inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-bg-surface px-3.5 py-2 text-xs font-medium text-text-primary transition-colors hover:border-primary/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" />
        <span>قبلی</span>
      </button>

      <span className="rounded-xl border border-border-subtle bg-bg-main px-4 py-2 text-xs font-semibold text-text-secondary tabular-nums">
        صفحه <span className="text-primary">{currentPage}</span> از {totalPages}
      </span>

      <button
        type="button"
        disabled={!hasNext || isFetching}
        onClick={() => onPageChange(currentPage + 1)}
        className="inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-bg-surface px-3.5 py-2 text-xs font-medium text-text-primary transition-colors hover:border-primary/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span>بعدی</span>
        <ChevronLeft className="h-4 w-4" />
      </button>
    </div>
  );
}