import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Clock, Film } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useMovies } from "../hooks";

export function HomeMoviesSection() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, isPlaceholderData } = useMovies(page);

  const movies = data?.results ?? [];
  const totalCount = data?.count ?? movies.length;
  const hasPrevious = Boolean(data?.previous);
  const hasNext = Boolean(data?.next);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Film className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold text-text-primary">فیلم‌های در حال اکران</h2>
          {!isLoading && !isError && (
            <span className="rounded-full bg-bg-surface px-2.5 py-0.5 text-xs text-text-secondary tabular-nums">
              {totalCount}
            </span>
          )}
        </div>

        <Link to="/movies" className="text-xs font-medium text-primary hover:underline">
          مشاهده همه فیلم‌ها ←
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-400">
          خطا در دریافت لیست فیلم‌ها.
        </div>
      ) : movies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 px-6 py-14 text-center">
          <Film className="mx-auto mb-3 h-10 w-10 text-text-secondary/50" />
          <p className="text-sm text-text-secondary">هنوز فیلم فعالی ثبت نشده است.</p>
        </div>
      ) : (
        <>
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
                      <span className="truncate max-w-[140px]">
                        {movie.created_by_cinema_name}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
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
    </section>
  );
}