import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Film,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuthUser } from "@/features/auth/hooks/hook"; 
import { MOVIE_GENRES } from "@/features/cinemas/types";
import { dashboardMoviesApi, type DashboardMovieDetail } from "@/features/dashboard/moviesApi";
import {
  useCreateMovie,
  useDashboardMovies,
  useDeleteMovie,
  useUpdateMovie,
} from "@/features/dashboard/moviesHooks";

const SELECTABLE_GENRES = MOVIE_GENRES.filter((g) => g.value !== "");

export function DashboardMoviesPage() {
  const { data: user } = useAuthUser();
  const [page, setPage] = useState(1);
  const [onlyMine, setOnlyMine] = useState(false);

  const { data, isLoading, isPlaceholderData } = useDashboardMovies(page);
  const createMovie = useCreateMovie();
  const updateMovie = useUpdateMovie();
  const deleteMovie = useDeleteMovie();

  // Form state (shared between Create & Edit)
  const [editingMovie, setEditingMovie] = useState<DashboardMovieDetail | null>(null);
  const [loadingEditId, setLoadingEditId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("DRAMA");
  const [duration, setDuration] = useState("100");
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [trailerFile, setTrailerFile] = useState<File | null>(null);

  const currentTenantId = user?.tenant?.id ?? null;
  const isSuperuser = user?.role === "superuser";

  const canManageMovie = (createdByCinema?: number | null) => {
    if (isSuperuser) return true;
    return Boolean(currentTenantId && createdByCinema === currentTenantId);
  };

  const resetForm = () => {
    setEditingMovie(null);
    setTitle("");
    setDescription("");
    setGenre("DRAMA");
    setDuration("100");
    setPosterFile(null);
    setTrailerFile(null);
  };

  const startEdit = async (movieId: number) => {
    try {
      setLoadingEditId(movieId);
      const detail = await dashboardMoviesApi.detail(movieId);
      setEditingMovie(detail);
      setTitle(detail.title ?? "");
      setDescription(detail.description ?? "");
      setGenre(detail.genre ?? "OTHER");
      setDuration(String(detail.duration_minutes ?? 100));
      setPosterFile(null);
      setTrailerFile(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setLoadingEditId(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const payload = {
      title: title.trim(),
      description: description.trim(),
      genre,
      duration_minutes: Number(duration) || 90,
      poster: posterFile,
      trailer: trailerFile,
    };

    if (editingMovie) {
      updateMovie.mutate(
        { id: editingMovie.id, payload },
        { onSuccess: () => resetForm() }
      );
    } else {
      createMovie.mutate(payload, { onSuccess: () => resetForm() });
    }
  };

  const movies = data?.results ?? [];
  const visibleMovies = onlyMine
    ? movies.filter((m) => canManageMovie(m.created_by_cinema))
    : movies;

  const isSubmitting = createMovie.isPending || updateMovie.isPending;

  return (
    <div className="space-y-6">
      {/* Create / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border-subtle bg-bg-surface p-5"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {editingMovie ? (
              <Pencil className="h-4 w-4 text-amber-400" />
            ) : (
              <Plus className="h-4 w-4 text-primary" />
            )}
            <h2 className="text-sm font-bold text-text-primary">
              {editingMovie ? `ویرایش فیلم: ${editingMovie.title}` : "ثبت فیلم جدید"}
            </h2>
          </div>

          {editingMovie && (
            <Button type="button" variant="ghost" size="sm" onClick={resetForm}>
              <X className="h-4 w-4" />
              <span>انصراف از ویرایش</span>
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label className="mb-1 block text-xs text-text-secondary">عنوان فیلم *</label>
            <Input
              required
              placeholder="مثلاً: میان‌ستاره‌ای"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">ژانر *</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none"
            >
              {SELECTABLE_GENRES.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">مدت زمان (دقیقه) *</label>
            <Input
              required
              type="number"
              min={1}
              max={600}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs text-text-secondary">توضیحات و خلاصه داستان *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="خلاصه داستان و جزئیات فیلم را وارد کنید..."
              className="w-full rounded-xl border border-border-subtle bg-bg-main px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none"
            />
          </div>

          {/* Poster Upload */}
          <div className="sm:col-span-1">
            <label className="mb-1 block text-xs text-text-secondary">پوستر فیلم (اختیاری)</label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border-subtle bg-bg-main px-3 py-2.5 text-xs text-text-secondary hover:border-primary/60">
              <Upload className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate">
                {posterFile ? posterFile.name : "انتخاب تصویر پوستر..."}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setPosterFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          {/* Trailer Upload */}
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-text-secondary">
              تریلر ویدیویی (mp4 / mkv / webm - اختیاری)
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border-subtle bg-bg-main px-3 py-2.5 text-xs text-text-secondary hover:border-primary/60">
              <Video className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate">
                {trailerFile ? trailerFile.name : "انتخاب فایل ویدیو تریلر..."}
              </span>
              <input
                type="file"
                accept="video/mp4,video/webm,.mkv"
                className="hidden"
                onChange={(e) => setTrailerFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : editingMovie ? (
              <Pencil className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>{editingMovie ? "ذخیره تغییرات" : "ثبت فیلم"}</span>
          </Button>
        </div>
      </form>

      {/* Movies List */}
      <div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-text-primary">
            لیست فیلم‌های فعال ({data?.count ?? 0})
          </h2>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-text-secondary">
            <input
              type="checkbox"
              checked={onlyMine}
              onChange={(e) => setOnlyMine(e.target.checked)}
              className="h-4 w-4 rounded accent-primary"
            />
            <span>فقط فیلم‌های ثبت‌شده توسط این سینما</span>
          </label>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-20 animate-pulse rounded-xl bg-bg-main" />
            ))}
          </div>
        ) : visibleMovies.length === 0 ? (
          <p className="py-8 text-center text-xs text-text-secondary">فیلمی برای نمایش وجود ندارد.</p>
        ) : (
          <div
            className={`space-y-3 transition-opacity ${
              isPlaceholderData ? "opacity-60" : "opacity-100"
            }`}
          >
            {visibleMovies.map((movie) => {
              const manageable = canManageMovie(movie.created_by_cinema);
              return (
                <div
                  key={movie.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border-subtle bg-bg-main p-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-bg-surface">
                      {movie.poster ? (
                        <img
                          src={movie.poster}
                          alt={movie.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-text-secondary/40">
                          <Film className="h-5 w-5" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-bold text-text-primary">
                          {movie.title}
                        </span>
                        {movie.genre_display && (
                          <span className="rounded bg-primary/15 px-2 py-0.5 text-[11px] font-bold text-primary">
                            {movie.genre_display}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
                        {movie.duration_minutes && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="h-3.5 w-3.5 text-primary" />
                            {movie.duration_minutes} دقیقه
                          </span>
                        )}
                        {movie.created_by_cinema_name && (
                          <span>ثبت‌کننده: {movie.created_by_cinema_name}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link to={`/movies/${movie.id}`}>
                      <Button type="button" variant="ghost" size="sm">
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>مشاهده</span>
                      </Button>
                    </Link>

                    {manageable && (
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={loadingEditId === movie.id}
                          onClick={() => startEdit(movie.id)}
                        >
                          {loadingEditId === movie.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Pencil className="h-3.5 w-3.5" />
                          )}
                          <span>ویرایش</span>
                        </Button>

                        <button
                          type="button"
                          disabled={deleteMovie.isPending}
                          onClick={() => {
                            if (window.confirm(`فیلم «${movie.title}» حذف/غیرفعال شود؟`)) {
                              deleteMovie.mutate(movie.id);
                            }
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle text-text-secondary hover:border-red-500/40 hover:text-red-400"
                          title="حذف یا غیرفعال‌سازی"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {(data?.previous || data?.next) && (
          <div className="mt-5 flex items-center justify-center gap-3">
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
    </div>
  );
}