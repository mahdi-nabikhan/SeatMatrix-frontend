import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Armchair,
  ArrowRight,
  Building,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import { useBranchMovies } from "@/features/cinemas/hooks";
import { useBranchDetail, useBranchHalls } from "@/features/operations/hooks";

export function BranchDetailPage() {
  const { id } = useParams();
  const [hallsPage, setHallsPage] = useState(1);
  const [moviesPage, setMoviesPage] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { data: branch, isLoading, isError } = useBranchDetail(id);
  const {
    data: hallsData,
    isLoading: hallsLoading,
    isFetching: hallsFetching,
  } = useBranchHalls(id, undefined, hallsPage);

  const {
    data: moviesData,
    isLoading: moviesLoading,
    isFetching: moviesFetching,
  } = useBranchMovies(id, undefined, moviesPage);

  const halls = hallsData?.results ?? [];
  const movies = moviesData?.results ?? [];

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-80 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface" />
      </div>
    );
  }

  if (isError || !branch) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <p className="text-sm text-red-400">اطلاعات این شعبه پیدا نشد.</p>
        <Link to="/" className="mt-4 inline-block text-xs text-primary hover:underline">
          بازگشت به صفحه اصلی
        </Link>
      </div>
    );
  }

  const rawFacilities: unknown = branch.facilities;
  const facilitiesList: string[] = Array.isArray(rawFacilities)
    ? rawFacilities.map((f) => String(f)).filter(Boolean)
    : typeof rawFacilities === "string"
      ? rawFacilities
          .split(",")
          .map((f) => f.trim())
          .filter(Boolean)
      : rawFacilities && typeof rawFacilities === "object"
        ? Object.entries(rawFacilities as Record<string, unknown>)
            .filter(([, value]) => Boolean(value))
            .map(([key, value]) => (typeof value === "string" ? value : key))
        : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-primary"
      >
        <ArrowRight className="h-4 w-4" />
        <span>بازگشت</span>
      </Link>

      {/* Branch Hero */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
        <div className="relative flex h-60 items-center justify-center bg-gradient-to-br from-bg-elevated via-bg-surface to-primary/20">
          {branch.cover_image ? (
            <img
              src={branch.cover_image}
              alt={branch.branch_name}
              className="h-full w-full object-cover"
            />
          ) : (
            <Building className="h-14 w-14 text-text-secondary/40" />
          )}

          <span
            className={`absolute right-4 top-4 rounded-lg px-3 py-1 text-xs font-medium backdrop-blur-sm ${
              branch.is_active
                ? "bg-emerald-500/20 text-emerald-400"
                : "bg-bg-main/80 text-text-secondary"
            }`}
          >
            {branch.is_active ? "شعبه فعال" : "غیرفعال"}
          </span>
        </div>

        <div className="p-6 sm:p-8">
          <h1 className="text-2xl font-extrabold text-text-primary">{branch.branch_name}</h1>

          <div className="mt-4 space-y-2 text-sm text-text-secondary">
            {branch.address && (
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  {branch.address.province}، {branch.address.city} — {branch.address.full_address}
                  {branch.address.postal_code ? ` (کد پستی: ${branch.address.postal_code})` : ""}
                </span>
              </div>
            )}

            {branch.phone_number && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <span dir="ltr">{branch.phone_number}</span>
              </div>
            )}
          </div>

          {/* Facilities */}
          {facilitiesList.length > 0 && (
            <div className="mt-6 border-t border-border-subtle pt-5">
              <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-text-primary">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>امکانات شعبه</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {facilitiesList.map((facility, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-bg-main px-3 py-1 text-xs text-text-secondary"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                    {facility}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Movies List */}
      <section className="mt-10">
        <div className="mb-5 flex items-center gap-2">
          <Film className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-extrabold text-text-primary">فیلم‌های در حال اکران</h2>
          {!moviesLoading && (
            <span className="rounded-full bg-bg-surface px-2.5 py-0.5 text-xs text-text-secondary tabular-nums">
              {moviesData?.count ?? 0}
            </span>
          )}
        </div>

        {moviesLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-64 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
              />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 p-10 text-center text-xs text-text-secondary">
            در حال حاضر فیلمی در این شعبه اکران نمی‌شود.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {movies.map((movie) => (
                <Link
                  key={movie.id}
                  to={`/movies/${movie.id}`}
                  className="group block overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface transition-all hover:-translate-y-1 hover:border-primary/50"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-bg-elevated">
                    {movie.poster ? (
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Film className="h-10 w-10 text-text-secondary/40" />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="truncate font-bold text-text-primary transition-colors group-hover:text-primary">
                      {movie.title}
                    </h3>
                    <div className="mt-2 flex items-center justify-between text-xs text-text-secondary">
                      {movie.genre && <span>{movie.genre}</span>}
                      {movie.duration_minutes && (
                        <span className="tabular-nums">{movie.duration_minutes} دقیقه</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <Pagination
              currentPage={moviesPage}
              totalCount={moviesData?.count ?? 0}
              hasNext={Boolean(moviesData?.next)}
              hasPrevious={Boolean(moviesData?.previous)}
              onPageChange={setMoviesPage}
              isFetching={moviesFetching}
            />
          </>
        )}
      </section>

      {/* Halls List */}
      <section className="mt-10">
        <div className="mb-5 flex items-center gap-2">
          <Armchair className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-extrabold text-text-primary">سالن‌های نمایش</h2>
          {!hallsLoading && (
            <span className="rounded-full bg-bg-surface px-2.5 py-0.5 text-xs text-text-secondary tabular-nums">
              {hallsData?.count ?? 0}
            </span>
          )}
        </div>

        {hallsLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-36 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
              />
            ))}
          </div>
        ) : halls.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 p-10 text-center text-xs text-text-secondary">
            هنوز سالنی برای این شعبه ثبت نشده است.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {halls.map((hall) => (
                <Link
                  key={hall.id}
                  to={`/halls/${hall.id}`}
                  className="group block overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface transition-all hover:-translate-y-1 hover:border-primary/50"
                >
                  {hall.image && (
                    <div className="aspect-[16/9] overflow-hidden bg-bg-elevated">
                      <img
                        src={hall.image}
                        alt={hall.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-text-primary transition-colors group-hover:text-primary">
                        {hall.name}
                      </h3>
                      <span className="rounded-md bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary">
                        {hall.hall_type_display}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-text-secondary tabular-nums">
                      ظرفیت: {hall.capacity} صندلی
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            <Pagination
              currentPage={hallsPage}
              totalCount={hallsData?.count ?? 0}
              hasNext={Boolean(hallsData?.next)}
              hasPrevious={Boolean(hallsData?.previous)}
              onPageChange={setHallsPage}
              isFetching={hallsFetching}
            />
          </>
        )}
      </section>

      {/* Gallery */}
      {branch.gallery_images && branch.gallery_images.length > 0 && (
        <section className="mt-10 rounded-2xl border border-border-subtle bg-bg-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-text-primary">گالری تصاویر شعبه</h2>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {branch.gallery_images.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedImage(item.image)}
                className="group overflow-hidden rounded-xl border border-border-subtle bg-bg-elevated text-right"
              >
                <div className="aspect-video overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.caption || branch.branch_name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                {item.caption && (
                  <p className="truncate px-2.5 py-2 text-[11px] text-text-secondary">
                    {item.caption}
                  </p>
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Lightbox */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <img
            src={selectedImage}
            alt={branch.branch_name}
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}