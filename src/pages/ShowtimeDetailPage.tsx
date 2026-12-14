import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Armchair,
  ArrowRight,
  Building,
  Calendar,
  Clock,
  Crown,
  Film,
  Image as ImageIcon,
  Loader2,
  Play,
  Ticket,
  X,
} from "lucide-react";
import { useShowtimeDetail } from "@/features/operations/hooks";
import { useHoldSeats, useLiveSeatMap } from "@/features/orders/hooks";
import type { LiveSeat } from "@/features/orders/types";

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

function formatPrice(price: number) {
  return `${new Intl.NumberFormat("fa-IR").format(price)} تومان`;
}

export function ShowtimeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [selectedSeatIds, setSelectedSeatIds] = useState<number[]>([]);
  const [showTrailer, setShowTrailer] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: showtime, isLoading, isError } = useShowtimeDetail(id);
  const { data: liveMap, isLoading: seatsLoading } = useLiveSeatMap(id);
  const holdSeatsMutation = useHoldSeats();

  useEffect(() => {
    if (!liveMap?.seats) return;
    const myReservedIds = liveMap.seats
      .filter((s) => s.status === "RESERVED_BY_ME")
      .map((s) => s.showtime_seat_id);

    if (myReservedIds.length > 0 && selectedSeatIds.length === 0) {
      setSelectedSeatIds(myReservedIds);
    }
  }, [liveMap?.seats]);

  const rows = useMemo(() => {
    if (!liveMap?.seats) return [];
    const grouped = new Map<string, LiveSeat[]>();

    for (const item of liveMap.seats) {
      const list = grouped.get(item.row_label) ?? [];
      list.push(item);
      grouped.set(item.row_label, list);
    }

    return Array.from(grouped.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([rowLabel, seats]) => ({
        rowLabel,
        seats: seats.sort((a, b) => a.seat_number - b.seat_number),
      }));
  }, [liveMap?.seats]);

  const toggleSeat = (seat: LiveSeat) => {
    if (seat.status !== "AVAILABLE" && seat.status !== "RESERVED_BY_ME") return;
    setErrorMsg(null);

    setSelectedSeatIds((prev) => {
      if (prev.includes(seat.showtime_seat_id)) {
        return prev.filter((item) => item !== seat.showtime_seat_id);
      }
      if (prev.length >= 10) {
        setErrorMsg("حداکثر ۱۰ صندلی در هر سفارش می‌توانید انتخاب کنید.");
        return prev;
      }
      return [...prev, seat.showtime_seat_id];
    });
  };

  const handleHoldSeats = async () => {
    if (!showtime || selectedSeatIds.length === 0) return;
    setErrorMsg(null);

    try {
      const res = await holdSeatsMutation.mutateAsync({
        showtime_id: showtime.id,
        showtime_seat_ids: selectedSeatIds,
      });

      navigate("/checkout", {
        state: {
          holdData: res,
          showtimeTitle: showtime.movie.title,
          hallName: showtime.hall_name,
          branchName: showtime.branch_name,
          startTime: showtime.start_time,
        },
      });
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail ||
        (Array.isArray(err?.response?.data) ? err.response.data[0] : null) ||
        "خطا در رزرو صندلی‌ها. لطفاً دوباره تلاش کنید.";
      setErrorMsg(String(detail));
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface" />
      </div>
    );
  }

  if (isError || !showtime) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <p className="text-sm text-red-400">اطلاعات این سانس پیدا نشد.</p>
        <Link to="/" className="mt-4 inline-block text-xs text-primary hover:underline">
          بازگشت به صفحه اصلی
        </Link>
      </div>
    );
  }

  const { movie } = showtime;
  const { date, time } = formatShowtime(showtime.start_time);
  const basePrice = Number(liveMap?.base_price ?? showtime.base_price) || 0;
  const liveSeats = liveMap?.seats ?? [];
  const selectedSeats = liveSeats.filter((s) => selectedSeatIds.includes(s.showtime_seat_id));
  const totalPrice = selectedSeats.length * basePrice;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={`/halls/${showtime.hall}`}
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-primary"
      >
        <ArrowRight className="h-4 w-4" />
        <span>بازگشت به {showtime.hall_name}</span>
      </Link>

      {/* Movie & Showtime Header */}
      <div className="rounded-2xl border border-border-subtle bg-bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="h-56 w-40 shrink-0 self-center overflow-hidden rounded-xl border border-border-subtle bg-bg-elevated md:self-start">
            {movie.poster ? (
              <img src={movie.poster} alt={movie.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Film className="h-10 w-10 text-text-secondary/40" />
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-extrabold text-text-primary">{movie.title}</h1>
                  <span className="rounded-lg bg-primary/15 px-2.5 py-1 text-xs font-bold text-primary">
                    {movie.genre_display}
                  </span>
                </div>

                <div className="rounded-xl border border-border-subtle bg-bg-main px-4 py-2 text-center">
                  <span className="block text-[11px] text-text-secondary">قیمت هر بلیط</span>
                  <span className="text-sm font-bold text-primary tabular-nums">
                    {formatPrice(basePrice)}
                  </span>
                </div>
              </div>

              <p className="mt-1 text-xs text-text-secondary tabular-nums">
                مدت زمان: {movie.duration_minutes} دقیقه
              </p>

              {movie.description && (
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  {movie.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <Building className="h-4 w-4 text-primary" />
                  {showtime.branch_name}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Armchair className="h-4 w-4 text-primary" />
                  {showtime.hall_name}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-primary" />
                  {date}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="h-4 w-4 text-primary" />
                  {time}
                </span>
              </div>

              {movie.trailer && (
                <button
                  type="button"
                  onClick={() => setShowTrailer(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary/20"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>پخش تریلر</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Seat Map */}
      <section className="mt-8 rounded-2xl border border-border-subtle bg-bg-surface p-6">
        <div className="mx-auto mb-10 max-w-md text-center">
          <div className="h-2 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent" />
          <span className="mt-2 inline-block text-xs text-text-secondary">پرده نمایش</span>
        </div>

        {seatsLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : rows.length === 0 ? (
          <div className="py-12 text-center text-xs text-text-secondary">
            صندلی‌ای برای این سانس تعریف نشده است.
          </div>
        ) : (
          <div className="overflow-x-auto pb-4">
            <div className="mx-auto flex w-fit flex-col gap-3">
              {rows.map(({ rowLabel, seats }) => (
                <div key={rowLabel} className="flex items-center gap-3">
                  <span className="w-6 text-center text-xs font-bold text-text-secondary">
                    {rowLabel}
                  </span>

                  <div className="flex items-center gap-2">
                    {seats.map((seat) => {
                      const isSelected = selectedSeatIds.includes(seat.showtime_seat_id);
                      const isSelectable =
                        seat.status === "AVAILABLE" || seat.status === "RESERVED_BY_ME";

                      let seatStyle =
                        "border-border-subtle bg-bg-main text-text-primary hover:border-primary";
                      if (seat.status === "SOLD") {
                        seatStyle =
                          "cursor-not-allowed border-red-500/20 bg-red-500/10 text-red-400/50";
                      } else if (seat.status === "RESERVED") {
                        seatStyle =
                          "cursor-not-allowed border-amber-500/20 bg-amber-500/10 text-amber-400/60";
                      } else if (isSelected) {
                        seatStyle = "border-primary bg-primary text-white shadow-sm";
                      } else if (seat.is_vip) {
                        seatStyle =
                          "border-amber-400/50 bg-amber-500/10 text-amber-300 hover:border-amber-400";
                      }

                      return (
                        <button
                          key={seat.showtime_seat_id}
                          type="button"
                          disabled={!isSelectable}
                          onClick={() => toggleSeat(seat)}
                          title={`ردیف ${seat.row_label} - صندلی ${seat.seat_number}${seat.is_vip ? " (VIP)" : ""}`}
                          className={`relative flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition-all ${seatStyle}`}
                        >
                          {seat.seat_number}
                          {seat.is_vip && (
                            <Crown className="absolute -right-1 -top-1 h-3 w-3 text-amber-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-5 border-t border-border-subtle pt-5 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-border-subtle bg-bg-main" />
            آزاد
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-amber-400/50 bg-amber-500/10" />
            VIP
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-primary bg-primary" />
            انتخاب شما
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-amber-500/20 bg-amber-500/10" />
            در حال رزرو
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-red-500/20 bg-red-500/10" />
            فروخته‌شده
          </span>
        </div>
      </section>

      {errorMsg && (
        <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-400">
          {errorMsg}
        </div>
      )}

      {/* Selection Summary Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-bg-surface p-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <Ticket className="h-4 w-4 text-primary" />
            <span>صندلی‌های انتخاب‌شده ({selectedSeats.length}):</span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {selectedSeats.length === 0 ? (
              <span className="text-xs text-text-secondary/70">
                برای ادامه حداقل یک صندلی انتخاب کنید.
              </span>
            ) : (
              selectedSeats.map((s) => (
                <span
                  key={s.showtime_seat_id}
                  className="rounded-md bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary tabular-nums"
                >
                  {s.row_label}
                  {s.seat_number}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-left">
            <span className="block text-[11px] text-text-secondary">مبلغ کل</span>
            <span className="text-base font-extrabold text-text-primary tabular-nums">
              {formatPrice(totalPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={selectedSeats.length === 0 || holdSeatsMutation.isPending}
            onClick={handleHoldSeats}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {holdSeatsMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>ادامه و رزرو بلیط</span>
          </button>
        </div>
      </div>

      {/* Movie Gallery */}
      {movie.gallery_images && movie.gallery_images.length > 0 && (
        <section className="mt-8 rounded-2xl border border-border-subtle bg-bg-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-text-primary">گالری تصاویر فیلم</h2>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {movie.gallery_images.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedImage(item.image)}
                className="group overflow-hidden rounded-xl border border-border-subtle bg-bg-elevated text-right"
              >
                <div className="aspect-video overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.caption || movie.title}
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

      {/* Trailer Modal */}
      {showTrailer && movie.trailer && (
        <div
          onClick={() => setShowTrailer(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface"
          >
            <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
              <span className="text-xs font-bold text-text-primary">تریلر {movie.title}</span>
              <button
                type="button"
                onClick={() => setShowTrailer(false)}
                className="rounded-lg p-1 text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <video src={movie.trailer} controls autoPlay className="max-h-[75vh] w-full bg-black" />
          </div>
        </div>
      )}

      {/* Image Lightbox */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <img
            src={selectedImage}
            alt={movie.title}
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}