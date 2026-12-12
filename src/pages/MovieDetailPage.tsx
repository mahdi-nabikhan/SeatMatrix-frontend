import { Link, useParams } from "react-router-dom";
import { ArrowRight, Clock, Film, Images, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useMovieDetail } from "@/features/cinemas/hooks";

export function MovieDetailPage() {
  const { movieId } = useParams();
  const { data: movie, isLoading, isError } = useMovieDetail(movieId);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="h-96 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface" />
      </div>
    );
  }

  if (isError || !movie) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <p className="text-sm text-red-400">اطلاعات این فیلم یافت نشد.</p>
        <Link to="/" className="mt-4 inline-block text-xs font-bold text-primary hover:underline">
          بازگشت به صفحه اصلی
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-primary"
      >
        <ArrowRight className="h-4 w-4" />
        <span>بازگشت به صفحه اصلی</span>
      </Link>

      {/* Main Card */}
      <div className="grid grid-cols-1 gap-6 rounded-2xl border border-border-subtle bg-bg-surface p-6 md:grid-cols-3">
        {/* Poster */}
        <div className="overflow-hidden rounded-xl border border-border-subtle bg-bg-main">
          {movie.poster ? (
            <img
              src={movie.poster}
              alt={movie.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[2/3] w-full items-center justify-center text-text-secondary/40">
              <Film className="h-12 w-12" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col justify-between md:col-span-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {movie.genre_display && (
                <span className="rounded-lg bg-primary/15 px-2.5 py-1 text-xs font-bold text-primary">
                  {movie.genre_display}
                </span>
              )}
              {movie.duration_minutes && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-bg-main px-2.5 py-1 text-xs text-text-secondary tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  {movie.duration_minutes} دقیقه
                </span>
              )}
            </div>

            <h1 className="mt-4 text-2xl font-extrabold text-text-primary sm:text-3xl">
              {movie.title}
            </h1>

            {movie.description && (
              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-text-secondary">
                {movie.description}
              </p>
            )}
          </div>

          {movie.created_by_cinema_name && (
            <div className="mt-6 border-t border-border-subtle pt-4 text-xs text-text-secondary">
              ثبت‌شده توسط: <span className="font-bold text-text-primary">{movie.created_by_cinema_name}</span>
            </div>
          )}
        </div>
      </div>

      {/* Trailer */}
      {movie.trailer && (
        <div className="mt-8 rounded-2xl border border-border-subtle bg-bg-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <PlayCircle className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-text-primary">تریلر فیلم</h2>
          </div>
          <video
            src={movie.trailer}
            controls
            className="aspect-video w-full rounded-xl bg-black"
          />
        </div>
      )}

      {/* Gallery */}
      {movie.gallery_images && movie.gallery_images.length > 0 && (
        <div className="mt-8 rounded-2xl border border-border-subtle bg-bg-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <Images className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-text-primary">گالری تصاویر</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {movie.gallery_images.map((item) => (
              <figure
                key={item.id}
                className="overflow-hidden rounded-xl border border-border-subtle bg-bg-main"
              >
                <img
                  src={item.image}
                  alt={item.caption ?? movie.title}
                  className="aspect-video w-full object-cover"
                />
                {item.caption && (
                  <figcaption className="p-2.5 text-xs text-text-secondary">
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}