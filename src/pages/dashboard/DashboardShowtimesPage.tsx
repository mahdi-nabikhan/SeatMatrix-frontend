import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Armchair,
  CalendarClock,
  Crown,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuthUser } from "@/features/auth/hooks/hook"; 
import { useDashboardMovies } from "@/features/dashboard/moviesHooks";
import { useBranchHalls, useDashboardBranches } from "@/features/dashboard/operationsHooks";
import type {
  DashboardShowtimeItem,
  ShowtimeSeatStatus,
} from "@/features/dashboard/showtimesApi";
import {
  useCreateShowtime,
  useDashboardShowtimeDetail,
  useDashboardShowtimes,
  useDeleteShowtime,
  useUpdateShowtime,
  useUpdateShowtimeSeatStatus,
} from "@/features/dashboard/showtimesHooks";

function toDateTimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function formatShowtimeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

const NEXT_STATUS: Record<ShowtimeSeatStatus, ShowtimeSeatStatus> = {
  AVAILABLE: "SOLD",
  SOLD: "RESERVED",
  RESERVED: "AVAILABLE",
};

export function DashboardShowtimesPage() {
  const { data: user } = useAuthUser();
  const isManager = Boolean(user?.is_tenant_manager);
  const managedBranchIds = user?.managed_branch_ids ?? [];

  const { data: allBranches = [], isLoading: loadingBranches } = useDashboardBranches();
  const visibleBranches = useMemo(() => {
    if (isManager) return allBranches;
    return allBranches.filter((b) => managedBranchIds.includes(b.id));
  }, [allBranches, isManager, managedBranchIds]);

  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const [selectedHallId, setSelectedHallId] = useState<string>("");
  const [movieId, setMovieId] = useState<string>("");
  const [startTime, setStartTime] = useState("");
  const [basePrice, setBasePrice] = useState("150000");

  const [editingShowtime, setEditingShowtime] = useState<DashboardShowtimeItem | null>(null);
  const [expandedShowtimeId, setExpandedShowtimeId] = useState<number | null>(null);

  useEffect(() => {
    if (visibleBranches.length === 0) {
      setSelectedBranchId(null);
      return;
    }
    if (!visibleBranches.some((b) => b.id === selectedBranchId)) {
      setSelectedBranchId(visibleBranches[0].id);
    }
  }, [visibleBranches, selectedBranchId]);

  const { data: halls = [] } = useBranchHalls(selectedBranchId);
  const activeHalls = useMemo(() => halls.filter((h) => h.is_active), [halls]);

  useEffect(() => {
    if (activeHalls.length === 0) {
      setSelectedHallId("");
      return;
    }
    if (!activeHalls.some((h) => String(h.id) === selectedHallId)) {
      setSelectedHallId(String(activeHalls[0].id));
    }
  }, [activeHalls, selectedHallId]);

  const { data: moviesData } = useDashboardMovies(1);
  const movies = moviesData?.results ?? [];

  useEffect(() => {
    if (!movieId && movies.length > 0) {
      setMovieId(String(movies[0].id));
    }
  }, [movies, movieId]);

  const { data: showtimes = [], isLoading: loadingShowtimes } = useDashboardShowtimes(
    { branch: selectedBranchId ?? undefined },
    Boolean(selectedBranchId)
  );

  const createShowtime = useCreateShowtime();
  const updateShowtime = useUpdateShowtime();
  const deleteShowtime = useDeleteShowtime();

  const resetForm = () => {
    setEditingShowtime(null);
    setStartTime("");
    setBasePrice("150000");
  };

  const startEdit = (item: DashboardShowtimeItem) => {
    setEditingShowtime(item);
    setMovieId(String(item.movie));
    setStartTime(toDateTimeLocalValue(item.start_time));
    setBasePrice(String(item.base_price));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!movieId || !startTime || !basePrice) return;

    const isoStartTime = new Date(startTime).toISOString();

    if (editingShowtime) {
      updateShowtime.mutate(
        {
          id: editingShowtime.id,
          payload: {
            movie: Number(movieId),
            start_time: isoStartTime,
            base_price: Number(basePrice),
          },
        },
        { onSuccess: () => resetForm() }
      );
    } else {
      if (!selectedHallId) return;
      createShowtime.mutate(
        {
          hall: Number(selectedHallId),
          movie: Number(movieId),
          start_time: isoStartTime,
          base_price: Number(basePrice),
        },
        { onSuccess: () => resetForm() }
      );
    }
  };

  const isSubmitting = createShowtime.isPending || updateShowtime.isPending;

  if (loadingBranches) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  if (visibleBranches.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 px-6 py-12 text-center">
        <CalendarClock className="mx-auto mb-3 h-9 w-9 text-text-secondary/50" />
        <p className="text-sm font-bold text-text-primary">
          ابتدا باید حداقل یک شعبه و سالن دارای صندلی ثبت شده باشد.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Branch Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-bg-surface p-4">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-primary" />
          <h2 className="text-base font-extrabold text-text-primary">مدیریت سانس‌ها</h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-text-secondary">انتخاب شعبه:</span>
          <select
            value={selectedBranchId ?? ""}
            onChange={(e) => {
              setSelectedBranchId(Number(e.target.value));
              setExpandedShowtimeId(null);
              resetForm();
            }}
            className="rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-xs font-bold text-text-primary focus:border-primary focus:outline-none"
          >
            {visibleBranches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.branch_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Create / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border-subtle bg-bg-surface p-5"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {editingShowtime ? (
              <Pencil className="h-4 w-4 text-amber-400" />
            ) : (
              <Plus className="h-4 w-4 text-primary" />
            )}
            <h3 className="text-sm font-bold text-text-primary">
              {editingShowtime
                ? `ویرایش سانس #${editingShowtime.id} (${editingShowtime.hall_name})`
                : "ثبت سانس جدید"}
            </h3>
          </div>

          {editingShowtime && (
            <Button type="button" variant="ghost" size="sm" onClick={resetForm}>
              <X className="h-4 w-4" />
              <span>انصراف</span>
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Hall (disabled when editing) */}
          <div>
            <label className="mb-1 block text-xs text-text-secondary">سالن *</label>
            <select
              required
              disabled={Boolean(editingShowtime) || activeHalls.length === 0}
              value={editingShowtime ? String(editingShowtime.hall) : selectedHallId}
              onChange={(e) => setSelectedHallId(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none disabled:opacity-60"
            >
              {activeHalls.length === 0 ? (
                <option value="">سالن فعالی ثبت نشده</option>
              ) : (
                activeHalls.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.hall_type_display ?? h.hall_type})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Movie */}
          <div>
            <label className="mb-1 block text-xs text-text-secondary">فیلم *</label>
            <select
              required
              value={movieId}
              onChange={(e) => setMovieId(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none"
            >
              {movies.length === 0 ? (
                <option value="">فیلم فعالی وجود ندارد</option>
              ) : (
                movies.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Start Time */}
          <div>
            <label className="mb-1 block text-xs text-text-secondary">تاریخ و ساعت شروع *</label>
            <Input
              required
              type="datetime-local"
              dir="ltr"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>

          {/* Base Price */}
          <div>
            <label className="mb-1 block text-xs text-text-secondary">قیمت پایه (تومان) *</label>
            <Input
              required
              type="number"
              min={1000}
              step={1000}
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting || (!editingShowtime && activeHalls.length === 0) || !movieId}
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : editingShowtime ? (
              <Pencil className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>{editingShowtime ? "ذخیره تغییرات" : "ثبت سانس"}</span>
          </Button>
        </div>
      </form>

      {/* Showtimes List */}
      <div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
        <h3 className="mb-4 text-sm font-bold text-text-primary">
          سانس‌های این شعبه ({showtimes.length})
        </h3>

        {loadingShowtimes ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-16 animate-pulse rounded-xl bg-bg-main" />
            ))}
          </div>
        ) : showtimes.length === 0 ? (
          <p className="py-8 text-center text-xs text-text-secondary">
            هنوز سانسی برای این شعبه ثبت نشده است.
          </p>
        ) : (
          <div className="space-y-3">
            {showtimes.map((st) => {
              const isExpanded = expandedShowtimeId === st.id;
              return (
                <div
                  key={st.id}
                  className="rounded-xl border border-border-subtle bg-bg-main p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-text-primary">
                          {st.movie_title}
                        </span>
                        <span className="rounded-md bg-primary/15 px-2 py-0.5 text-[11px] font-bold text-primary">
                          {st.hall_name}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary tabular-nums">
                        <span>{formatShowtimeDate(st.start_time)}</span>
                        <span>•</span>
                        <span className="font-bold text-text-primary">
                          {Number(st.base_price).toLocaleString("fa-IR")} تومان
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={isExpanded ? "primary" : "ghost"}
                        onClick={() => setExpandedShowtimeId(isExpanded ? null : st.id)}
                      >
                        <Armchair className="h-3.5 w-3.5" />
                        <span>{isExpanded ? "بستن نقشه صندلی" : "مدیریت صندلی‌ها"}</span>
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => startEdit(st)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>ویرایش</span>
                      </Button>

                      <button
                        type="button"
                        disabled={deleteShowtime.isPending}
                        onClick={() => {
                          if (window.confirm(`سانس «${st.movie_title}» حذف شود؟`)) {
                            deleteShowtime.mutate(st.id);
                          }
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle text-text-secondary hover:border-red-500/40 hover:text-red-400"
                        title="حذف سانس"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && <ShowtimeSeatsControl showtimeId={st.id} />}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function ShowtimeSeatsControl({ showtimeId }: { showtimeId: number }) {
  const { data, isLoading } = useDashboardShowtimeDetail(showtimeId);
  const updateStatus = useUpdateShowtimeSeatStatus(showtimeId);

  const rowsMap = useMemo(() => {
    const seats = data?.showtime_seats ?? [];
    const map = new Map<string, typeof seats>();
    for (const s of seats) {
      const list = map.get(s.row_label) ?? [];
      list.push(s);
      map.set(s.row_label, list);
    }
    return Array.from(map.entries());
  }, [data?.showtime_seats]);

  if (isLoading) {
    return <div className="mt-4 h-24 animate-pulse rounded-xl bg-bg-surface" />;
  }

  return (
    <div className="mt-4 space-y-3 border-t border-border-subtle pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
        <span>کلیک روی هر صندلی وضعیت آن را تغییر می‌دهد (آزاد → فروخته‌شده → رزرو)</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> آزاد
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> رزرو
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" /> فروخته‌شده
          </span>
        </div>
      </div>

      {rowsMap.length === 0 ? (
        <p className="py-4 text-center text-xs text-text-secondary">
          صندلی‌ای برای این سانس ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-2 overflow-x-auto rounded-xl border border-border-subtle bg-bg-surface p-4">
          {rowsMap.map(([rowLabel, rowSeats]) => (
            <div key={rowLabel} className="flex items-center gap-2">
              <span className="w-7 shrink-0 text-center font-mono text-xs font-bold text-text-secondary">
                {rowLabel}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {rowSeats.map((s) => {
                  const styleByStatus =
                    s.status === "SOLD"
                      ? "border-red-500/50 bg-red-500/15 text-red-400"
                      : s.status === "RESERVED"
                      ? "border-amber-400/50 bg-amber-500/15 text-amber-400"
                      : "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:border-emerald-400";

                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={updateStatus.isPending}
                      onClick={() =>
                        updateStatus.mutate({
                          showtimeSeatId: s.id,
                          status: NEXT_STATUS[s.status],
                        })
                      }
                      title={`${s.row_label}${s.seat_number} — ${s.status_display}`}
                      className={`flex h-8 w-9 items-center justify-center gap-0.5 rounded-lg border font-mono text-[11px] font-bold transition-colors ${styleByStatus}`}
                    >
                      {s.is_vip && <Crown className="h-2.5 w-2.5" />}
                      {s.seat_number}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}