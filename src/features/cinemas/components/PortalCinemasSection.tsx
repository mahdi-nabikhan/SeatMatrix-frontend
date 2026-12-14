import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCinemas } from "../hooks";
import { CinemaCard } from "./CinemaCard";

interface PortalCinemasSectionProps {
  searchQuery?: string;
}

export function PortalCinemasSection({ searchQuery = "" }: PortalCinemasSectionProps) {
  const [page, setPage] = useState(1);
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading, isError, isPlaceholderData } = useCinemas(page, debouncedQuery);

  const visibleCinemas = (data?.results ?? []).filter((c) => c.schema_name !== "public");
  const totalCount = data?.count ?? visibleCinemas.length;
  const hasPrevious = Boolean(data?.previous);
  const hasNext = Boolean(data?.next);
  const normalizedQuery = debouncedQuery.trim();

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold text-text-primary">انتخاب سینما</h2>
          {!isLoading && !isError && (
            <span className="rounded-full bg-bg-surface px-2.5 py-0.5 text-xs text-text-secondary tabular-nums">
              {totalCount}
            </span>
          )}
        </div>

        <Link to="/cinemas" className="text-xs font-medium text-primary hover:underline">
          مشاهده همه سینماها ←
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-400">
          خطا در دریافت لیست سینماها. از روشن بودن بک‌اند روی پورت 8088 مطمئن شوید.
        </div>
      ) : visibleCinemas.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 px-6 py-14 text-center">
          <Building2 className="mb-3 h-10 w-10 text-text-secondary/50" />
          <h3 className="text-base font-bold text-text-primary">
            {normalizedQuery ? "سینمایی با این عنوان پیدا نشد" : "هنوز سینمایی ثبت نشده است"}
          </h3>
          {!normalizedQuery && (
            <Link to="/register?role=manager" className="mt-4">
              <Button size="sm">
                <Plus className="h-4 w-4" />
                <span>ثبت اولین سینما</span>
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
              isPlaceholderData ? "opacity-60" : "opacity-100"
            }`}
          >
            {visibleCinemas.map((cinema, idx) => (
              <CinemaCard key={cinema.id ?? `${cinema.name}-${idx}`} cinema={cinema} />
            ))}
          </div>

          {(hasPrevious || hasNext) && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                disabled={!hasPrevious || isPlaceholderData}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronRight className="h-4 w-4" />
                <span>صفحه قبلی</span>
              </Button>

              <span className="rounded-lg border border-border-subtle bg-bg-surface px-3 py-1 text-xs font-bold text-text-secondary tabular-nums">
                صفحه {page}
              </span>

              <Button
                variant="ghost"
                size="sm"
                disabled={!hasNext || isPlaceholderData}
                onClick={() => setPage((p) => p + 1)}
              >
                <span>صفحه بعدی</span>
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}

      {/* B2B CTA Banner */}
      <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-2xl border border-border-subtle bg-gradient-to-l from-primary/10 via-bg-surface to-bg-surface p-6 sm:flex-row sm:p-8">
        <div>
          <h3 className="text-lg font-extrabold text-text-primary">
            صاحب یا مدیر سینما هستید؟
          </h3>
          <p className="mt-1 text-xs leading-6 text-text-secondary">
            فضای اختصاصی سینمای خودت رو با ساب‌دامین مستقل، نقشه صندلی و فروش آنلاین در چند دقیقه بساز.
          </p>
        </div>

        <Link to="/register?role=manager" className="shrink-0">
          <Button>
            <Plus className="h-4 w-4" />
            <span>ثبت سینمای جدید</span>
          </Button>
        </Link>
      </div>
    </section>
  );
}import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCinemas } from "../hooks";
import { CinemaCard } from "./CinemaCard";

interface PortalCinemasSectionProps {
  searchQuery?: string;
}

export function PortalCinemasSection({ searchQuery = "" }: PortalCinemasSectionProps) {
  const [page, setPage] = useState(1);
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading, isError, isPlaceholderData } = useCinemas(page, debouncedQuery);

  const visibleCinemas = (data?.results ?? []).filter((c) => c.schema_name !== "public");
  const totalCount = data?.count ?? visibleCinemas.length;
  const hasPrevious = Boolean(data?.previous);
  const hasNext = Boolean(data?.next);
  const normalizedQuery = debouncedQuery.trim();

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold text-text-primary">انتخاب سینما</h2>
          {!isLoading && !isError && (
            <span className="rounded-full bg-bg-surface px-2.5 py-0.5 text-xs text-text-secondary tabular-nums">
              {totalCount}
            </span>
          )}
        </div>

        <Link to="/cinemas" className="text-xs font-medium text-primary hover:underline">
          مشاهده همه سینماها ←
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-400">
          خطا در دریافت لیست سینماها. از روشن بودن بک‌اند روی پورت 8088 مطمئن شوید.
        </div>
      ) : visibleCinemas.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 px-6 py-14 text-center">
          <Building2 className="mb-3 h-10 w-10 text-text-secondary/50" />
          <h3 className="text-base font-bold text-text-primary">
            {normalizedQuery ? "سینمایی با این عنوان پیدا نشد" : "هنوز سینمایی ثبت نشده است"}
          </h3>
          {!normalizedQuery && (
            <Link to="/register?role=manager" className="mt-4">
              <Button size="sm">
                <Plus className="h-4 w-4" />
                <span>ثبت اولین سینما</span>
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
              isPlaceholderData ? "opacity-60" : "opacity-100"
            }`}
          >
            {visibleCinemas.map((cinema, idx) => (
              <CinemaCard key={cinema.id ?? `${cinema.name}-${idx}`} cinema={cinema} />
            ))}
          </div>

          {(hasPrevious || hasNext) && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                disabled={!hasPrevious || isPlaceholderData}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronRight className="h-4 w-4" />
                <span>صفحه قبلی</span>
              </Button>

              <span className="rounded-lg border border-border-subtle bg-bg-surface px-3 py-1 text-xs font-bold text-text-secondary tabular-nums">
                صفحه {page}
              </span>

              <Button
                variant="ghost"
                size="sm"
                disabled={!hasNext || isPlaceholderData}
                onClick={() => setPage((p) => p + 1)}
              >
                <span>صفحه بعدی</span>
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}

      {/* B2B CTA Banner */}
      <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-2xl border border-border-subtle bg-gradient-to-l from-primary/10 via-bg-surface to-bg-surface p-6 sm:flex-row sm:p-8">
        <div>
          <h3 className="text-lg font-extrabold text-text-primary">
            صاحب یا مدیر سینما هستید؟
          </h3>
          <p className="mt-1 text-xs leading-6 text-text-secondary">
            فضای اختصاصی سینمای خودت رو با ساب‌دامین مستقل، نقشه صندلی و فروش آنلاین در چند دقیقه بساز.
          </p>
        </div>

        <Link to="/register?role=manager" className="shrink-0">
          <Button>
            <Plus className="h-4 w-4" />
            <span>ثبت سینمای جدید</span>
          </Button>
        </Link>
      </div>
    </section>
  );
}