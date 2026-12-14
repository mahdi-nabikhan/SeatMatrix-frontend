import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  PlusCircle,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { apiClient } from "@/lib/apiClient";
import { buildTenantUrl, getTenantSubdomain } from "@/lib/tenant";

interface CinemaListItem {
  name: string;
  image?: string | null;
  description?: string | null;
  created_at?: string;
  schema_name: string;
}

interface PaginatedCinemas {
  count: number;
  next: string | null;
  previous: string | null;
  results: CinemaListItem[];
}

function normalizeCinemasResponse(data: unknown): PaginatedCinemas {
  if (Array.isArray(data)) {
    return {
      count: data.length,
      next: null,
      previous: null,
      results: data as CinemaListItem[],
    };
  }
  const obj = (data ?? {}) as Partial<PaginatedCinemas>;
  const results = Array.isArray(obj.results) ? obj.results : [];
  return {
    count: typeof obj.count === "number" ? obj.count : results.length,
    next: obj.next ?? null,
    previous: obj.previous ?? null,
    results,
  };
}

export function CinemasPage() {
  const currentSubdomain = getTenantSubdomain();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, isError, isPlaceholderData } = useQuery({
    queryKey: ["cinemas", "directory", debouncedSearch, page],
    queryFn: async () => {
      const params: Record<string, string | number> = { page };
      if (debouncedSearch) params.search = debouncedSearch;
      const { data: res } = await apiClient.get("/cinemas/list/", { params });
      return normalizeCinemasResponse(res);
    },
    placeholderData: keepPreviousData,
  });

  const cinemas = data?.results ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-extrabold text-text-primary">مجموعه‌های سینمایی</h1>
            {!isLoading && !isError && (
              <span className="rounded-full bg-bg-surface px-2.5 py-0.5 text-xs text-text-secondary tabular-nums">
                {data?.count ?? 0}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-text-secondary">
            سینمای مورد نظر خود را انتخاب کنید تا وارد پورتال اختصاصی سانس‌ها و شعبه‌های آن شوید.
          </p>
        </div>

        <Link to="/manager/register">
          <Button size="sm" variant="ghost">
            <PlusCircle className="h-4 w-4" />
            <span>ثبت سینمای جدید</span>
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="mb-8">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو بر اساس نام سینما یا ساب‌دامین..."
            className="w-full rounded-xl border border-border-subtle bg-bg-surface py-2.5 pl-3 pr-10 text-sm text-text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-400">
          خطا در دریافت لیست سینماها.
        </div>
      ) : cinemas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 px-6 py-16 text-center">
          <Building2 className="mx-auto mb-3 h-10 w-10 text-text-secondary/50" />
          <p className="text-sm font-bold text-text-primary">سینمایی با این مشخصات پیدا نشد</p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
            isPlaceholderData ? "opacity-60" : "opacity-100"
          }`}
        >
          {cinemas.map((cinema) => {
            const isCurrent = currentSubdomain === cinema.schema_name;
            return (
              <div
                key={cinema.schema_name}
                className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface transition-all hover:border-primary/50"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-bg-main">
                  {cinema.image ? (
                    <img
                      src={cinema.image}
                      alt={cinema.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-text-secondary/30">
                      <Building2 className="h-12 w-12" />
                    </div>
                  )}

                  <span
                    dir="ltr"
                    className="absolute left-3 top-3 rounded-lg bg-black/70 px-2.5 py-1 font-mono text-[11px] font-bold text-white backdrop-blur-sm"
                  >
                    {cinema.schema_name}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="truncate text-base font-extrabold text-text-primary">
                      {cinema.name}
                    </h2>
                    {isCurrent && (
                      <span className="shrink-0 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                        سینمای فعلی
                      </span>
                    )}
                  </div>

                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-6 text-text-secondary">
                    {cinema.description || "مشاهده شعبه‌ها، سالن‌ها و رزرو آنلاین بلیط."}
                  </p>

                  <a
                    href={buildTenantUrl(cinema.schema_name, "/")}
                    className="mt-4 block"
                  >
                    <Button size="sm" variant={isCurrent ? "ghost" : "primary"} className="w-full">
                      <span>ورود به پورتال سینما</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {(data?.previous || data?.next) && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            disabled={!data.previous || isPlaceholderData}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronRight className="h-4 w-4" />
            <span>قبلی</span>
          </Button>
          <span className="text-xs font-bold text-text-secondary tabular-nums">صفحه {page}</span>
          <Button
            variant="ghost"
            size="sm"
            disabled={!data.next || isPlaceholderData}
            onClick={() => setPage((p) => p + 1)}
          >
            <span>بعدی</span>
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}