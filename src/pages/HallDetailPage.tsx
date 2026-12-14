import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Armchair,
  ArrowRight,
  Building,
  Calendar,
  Clock,
  Film,
  Image as ImageIcon,
  MapPin,
  Ticket,
} from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import { useHallDetail, useHallShowtimes } from "@/features/operations/hooks";

function formatShowtime(isoDate: string) {
  const date = new Date(isoDate);
  return {
    date: new Intl.DateTimeFormat("fa-IR", {
      weekday: "short",
      month: "long",
      day: "numeric",
    }).format(date),
    time: new Intl.DateTimeFormat("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date),
  };
}

function formatPrice(price: string | number) {
  const num = Number(price);
  if (Number.isNaN(num)) return String(price);
  return `${new Intl.NumberFormat("fa-IR").format(num)} تومان`;
}

export function HallDetailPage() {
  const { id } = useParams();
  const [showtimesPage, setShowtimesPage] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { data: hall, isLoading, isError } = useHallDetail(id);
  const {
    data: showtimesData,
    isLoading: showtimesLoading,
    isFetching: showtimesFetching,
  } = useHallShowtimes(id, undefined, showtimesPage);

  const showtimes = showtimesData?.results ?? [];

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-80 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface" />
      </div>
    );
  }

  if (isError || !hall) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <p className="text-sm text-red-400">اطلاعات این سالن پیدا نشد.</p>
        <Link to="/" className="mt-4 inline-block text-xs text-primary hover:underline">
          بازگشت به صفحه اصلی
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={hall.branch ? `/branches/${hall.branch.id}` : "/"}
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-primary"
      >
        <ArrowRight className="h-4 w-4" />
        <span>{hall.branch ? `بازگشت به ${hall.branch.branch_name}` : "بازگشت"}</span>
      </Link>

      {/* Hall Hero */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
        <div className="relative flex h-60 items-center justify-center bg-gradient-to-br from-bg-elevated via-bg-surface to-primary/20">
          {hall.image ? (
            <img
              src={hall.image}
              alt={hall.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <Armchair className="h-14 w-14 text-text-secondary/40" />
          )}

          <span
            className={`absolute right-4 top-4 rounded-lg px-3 py-1 text-xs font-medium backdrop-blur-sm ${
              hall.is_active
                ? "bg-emerald-500/20 text-emerald-400"
                : "bg-bg-main/80 text-text-secondary"
            }`}
          >
            {hall.is_active ? "سالن فعال" : "غیرفعال"}
          </span>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-extrabold text-text-primary">{hall.name}</h1>
            <span className="rounded-lg bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
              {hall.hall_type_display}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-secondary">
            <div className="flex items-center gap-2">
              <Armchair className="h-4 w-4 shrink-0 text-primary" />
              <span className="tabular-nums">ظرفیت: {hall.capacity} صندلی</span>
            </div>

            {hall.branch && (
              <Link
                to={`/branches/${hall.branch.id}`}
                className="flex items-center gap-2 hover:text-primary"
              >
                <Building className="h-4 w-4 shrink-0 text-primary" />
                <span>شعبه: {hall.branch.branch_name}</span>
              </Link>
            )}

            {hall.branch?.city && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-primary" />
                <span>
                  {hall.branch.province}، {hall.branch.city}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Showtimes List */}
      <section className="mt-10">
        <div className="mb-5 flex items-center gap-2">
          <Ticket className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-extrabold text-text-primary">سانس‌های این سالن</h2>
          {!showtimesLoading && (
            <span className="rounded-full bg-bg-surface px-2.5 py-0.5 text-xs text-text-secondary tabular-nums">
              {showtimesData?.count ?? 0}
            </span>
          )}
        </div>

        {showtimesLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-36 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
              />
            ))}
          </div>
        ) : showtimes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 p-10 text-center text-xs text-text-secondary">
            در حال حاضر سانسی برای این سالن ثبت نشده است.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {showtimes.map((showtime) => {
                const { date, time } = formatShowtime(showtime.start_time);
                return (
                  <Link
                    key={showtime.id}
                    to={`/showtimes/${showtime.id}`}
                    className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-bg-surface p-5 transition-all hover:-translate-y-1 hover:border-primary/50"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Film className="h-4 w-4 shrink-0 text-primary" />
                        <h3 className="truncate font-bold text-text-primary transition-colors group-hover:text-primary">
                          {showtime.movie_title}
                        </h3>
                      </div>

                      <div className="mt-3 flex items-center gap-4 text-xs text-text-secondary">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-primary" />
                          {date}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="h-3.5 w-3.5 text-primary" />
                          {time}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                      <span className="text-xs font-bold text-text-primary tabular-nums">
                        {formatPrice(showtime.base_price)}
                      </span>
                      <span className="text-xs font-medium text-primary">انتخاب صندلی ←</span>
                    </div>
                  </Link>
                );
              })}
            </div>

            <Pagination
              currentPage={showtimesPage}
              totalCount={showtimesData?.count ?? 0}
              hasNext={Boolean(showtimesData?.next)}
              hasPrevious={Boolean(showtimesData?.previous)}
              onPageChange={setShowtimesPage}
              isFetching={showtimesFetching}
            />
          </>
        )}
      </section>

      {/* Gallery */}
      {hall.gallery_images && hall.gallery_images.length > 0 && (
        <section className="mt-10 rounded-2xl border border-border-subtle bg-bg-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-text-primary">گالری تصاویر سالن</h2>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {hall.gallery_images.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedImage(item.image)}
                className="group overflow-hidden rounded-xl border border-border-subtle bg-bg-elevated text-right"
              >
                <div className="aspect-video overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.caption || hall.name}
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
            alt={hall.name}
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}