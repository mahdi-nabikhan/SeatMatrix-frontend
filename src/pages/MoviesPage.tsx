import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Clock, Film, Filter, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AIMovieAssistant } from "@/features/cinemas/components/AIMovieAssistant";
import { useSearchMovies } from "@/features/cinemas/hooks";
import { MOVIE_GENRES } from "@/features/cinemas/types";
import { isTenantDomain } from "@/lib/tenant";

export function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isTenant = isTenantDomain();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [debouncedQ, setDebouncedQ] = useState(q);
  const [genre, setGenre] = useState(searchParams.get("genre") ?? "");
  const [minDuration, setMinDuration] = useState("");
  const [maxDuration, setMaxDuration] = useState("");
  const [onlyShowing, setOnlyShowing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQ(q);
      const next = new URLSearchParams();
      if (q.trim()) next.set("q", q.trim());
      if (genre) next.set("genre", genre);
      setSearchParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(timer);
  }, [q, genre, setSearchParams]);

  const { data, isLoading, isError, isPlaceholderData } = useSearchMovies({
    q: debouncedQ,
    genre: genre || undefined,
    min_duration: minDuration ? Number(minDuration) : undefined,
    max_duration: maxDuration ? Number(maxDuration) : undefined,
    only_showing: isTenant ? onlyShowing : false,
  });

  const movies = data?.results ?? [];

  const handleReset = () => {
    setQ("");
    setDebouncedQ("");
    setGenre("");
    setMinDuration("");
    setMaxDuration("");
    setOnlyShowing(false);
  };

  return (
    <div className="py-10">
      <AIMovieAssistant />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Film className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-extrabold text-text-primary">جستجوی فیلم‌ها</h1>
            {!isLoading && !isError && (
              <span className="rounded-full bg-bg-surface px-2.5 py-0.5 text-xs text-text-secondary tabular-nums">
                {data?.count ?? 0}
              </span>
            )}
          </div>

          {data?.engine && (
            <span className="rounded-lg border border-border-subtle bg-bg-surface px-2.5 py-1 font-mono text-[11px] text-text-secondary">
              Search Engine: {data.engine}
            </span>
          )}
        </div>

        <div className="mb-8 rounded-2xl border border-border-subtle bg-bg-surface p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="جستجو در عنوان یا توضیحات فیلم..."
                className="w-full rounded-xl border border-border-subtle bg-bg-main py-2.5 pl-3 pr-10 text-sm text-text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none"
              >
                {MOVIE_GENRES.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <input
                type="number"
                min={1}
                value={minDuration}
                onChange={(e) => setMinDuration(e.target.value)}
                placeholder="حداقل دقیقه"
                className="w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2.5 text-sm text-text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <input
                type="number"
                min={1}
                value={maxDuration}
                onChange={(e) => setMaxDuration(e.target.value)}
                placeholder="حداکثر دقیقه"
                className="w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2.5 text-sm text-text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
                <Filter className="h-3.5 w-3.5 text-primary" />
                فیلترهای پیشرفته
              </span>

              {isTenant && (
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-primary">
                  <input
                    type="checkbox"
                    checked={onlyShowing}
                    onChange={(e) => setOnlyShowing(e.target.checked)}
                    className="h-4 w-4 rounded border-border-subtle accent-primary"
                  />
                  <span>فقط فیلم‌های دارای سانس فعال در این سینما</span>
                </label>
              )}
            </div>

            <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>پاک کردن فیلترها</span>
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-400">
            خطا در جستجوی فیلم‌ها.
          </div>
        ) : movies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 px-6 py-16 text-center">
            <Film className="mx-auto mb-3 h-10 w-10 text-text-secondary/50" />
            <p className="text-sm font-bold text-text-primary">فیلمی با این مشخصات پیدا نشد</p>
            <p className="mt-1 text-xs text-text-secondary">
              فیلترها را تغییر دهید یا از دستیار هوشمند بالا کمک بگیرید.
            </p>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
              isPlaceholderData ? "opacity-60" : "opacity-100"
            }`}
          >
            {movies.map((movie) => (
              <Link
                key={movie.id}
                to={`/movies/${movie.id}`}
                className="group overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface transition-all hover:border-primary/50"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-bg-main">
                  {movie.poster ? (
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-text-secondary/40">
                      <Film className="h-10 w-10" />
                    </div>
                  )}

                  {movie.genre_display && (
                    <span className="absolute right-3 top-3 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                      {movie.genre_display}
                    </span>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="line-clamp-1 text-base font-bold text-text-primary group-hover:text-primary">
                    {movie.title}
                  </h3>

                  <div className="mt-3 flex items-center justify-between text-xs text-text-secondary">
                    {movie.duration_minutes ? (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        {movie.duration_minutes} دقیقه
                      </span>
                    ) : (
                      <span />
                    )}

                    {movie.created_by_cinema_name && (
                      <span className="max-w-[140px] truncate">
                        {movie.created_by_cinema_name}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}