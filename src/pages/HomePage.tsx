import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Armchair, Clock, Search, ShieldCheck, Sparkles, Star, Ticket } from "lucide-react";
import { Button } from "@/components/ui/Button";

const SAMPLE_MOVIES = [
  { id: 1, title: "اوپنهایمر", genre: "درام / تاریخی", duration: "۱۸۰ دقیقه", rating: "8.4" },
  { id: 2, title: "تل‌ماسه: بخش دوم", genre: "علمی-تخیلی", duration: "۱۶۶ دقیقه", rating: "8.6" },
  { id: 3, title: "میان‌ستاره‌ای", genre: "علمی-تخیلی / ماجراجویی", duration: "۱۶۹ دقیقه", rating: "8.7" },
  { id: 4, title: "شوالیه تاریکی", genre: "اکشن / جنایی", duration: "۱۵۲ دقیقه", rating: "9.0" },
];

export function HomePage() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/movies?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="relative overflow-hidden">
      {/* Ambient Cinema Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-96 w-[46rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
      />

      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-4 pb-14 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-surface/90 px-3.5 py-1.5 text-xs font-medium text-text-secondary">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span>انتخاب زنده صندلی با قفل لحظه‌ای و پرداخت آنلاین</span>
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-text-primary sm:text-5xl">
            بلیت سینمای خودت رو
            <span className="text-primary"> در چند ثانیه </span>
            رزرو کن
          </h1>

          <p className="mt-4 text-sm leading-7 text-text-secondary sm:text-base">
            از بین فیلم‌های در حال اکران و سالن‌های استاندارد و VIP، بهترین صندلی رو
            مستقیماً روی نقشه زنده انتخاب کن.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-border-subtle bg-bg-surface p-2 shadow-2xl shadow-black/10 dark:shadow-black/40 focus-within:border-primary/70"
          >
            <Search className="mr-2 h-5 w-5 shrink-0 text-text-secondary" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی نام فیلم، ژانر یا سینما..."
              className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-secondary focus:outline-none"
            />
            <Button type="submit" size="md">
              جستجو
            </Button>
          </form>
        </div>

        {/* Highlights */}
        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-bg-surface/70 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Armchair className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-text-primary">نقشه زنده صندلی</p>
              <p className="text-xs text-text-secondary">مشاهده لحظه‌ای صندلی‌های آزاد و VIP</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-bg-surface/70 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-text-primary">قفل موقت رزرو</p>
              <p className="text-xs text-text-secondary">تضمین عدم تداخل هنگام پرداخت</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-bg-surface/70 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-text-primary">بلیت آنی و QR</p>
              <p className="text-xs text-text-secondary">صدور سریع بلیت پس از تایید درگاه</p>
            </div>
          </div>
        </div>
      </section>

      {/* Now Showing Preview */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold text-text-primary">در حال اکران</h2>
          </div>
          <Link to="/movies" className="text-xs font-medium text-primary hover:underline">
            مشاهده همه فیلم‌ها ←
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_MOVIES.map((movie) => (
            <div
              key={movie.id}
              className="group overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface transition-all hover:-translate-y-1 hover:border-primary/50"
            >
              <div className="relative flex aspect-[2/3] w-full flex-col justify-between bg-gradient-to-br from-bg-elevated via-bg-surface to-primary/20 p-4">
                <div className="flex justify-end">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-bg-main/80 px-2 py-1 text-xs font-bold text-accent backdrop-blur-sm tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                    {movie.rating}
                  </span>
                </div>
                <div>
                  <span className="inline-block rounded-md bg-primary/90 px-2 py-0.5 text-[11px] font-medium text-white">
                    {movie.genre}
                  </span>
                </div>
              </div>

              <div className="p-4">
                <h3 className="font-bold text-text-primary transition-colors group-hover:text-primary">
                  {movie.title}
                </h3>
                <p className="mt-1 text-xs text-text-secondary tabular-nums">{movie.duration}</p>
                <Link to="/movies" className="mt-4 block">
                  <Button variant="secondary" size="sm" className="w-full">
                    انتخاب سانس و بلیت
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}