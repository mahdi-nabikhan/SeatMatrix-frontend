import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Armchair,
  ArrowRight,
  Clock,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PortalCinemasSection } from "@/features/cinemas/components/PortalCinemasSection";
import { CinemaBranchesSection } from "@/features/operations/components/CinemaBranchesSection";
import { HomeMoviesSection } from "@/features/cinemas/components/HomeMoviesSection";
import { getPortalUrl, getTenantSubdomain, isTenantDomain } from "@/lib/tenant";

export function HomePage() {
  const isTenant = isTenantDomain();
  const subdomain = getTenantSubdomain();

  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleTenantSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/movies?q=${encodeURIComponent(query.trim())}`);
  };

  // حالت ۲: داخل ساب‌دامین یک سینما (مثلاً test.lvh.me:3000)
  if (isTenant && subdomain) {
    return (
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 h-96 w-[46rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
        />

        <section className="relative mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-surface/90 px-3.5 py-1.5 text-xs font-medium text-text-secondary">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              <span>پنل اختصاصی سینما</span>
              <span dir="ltr" className="font-bold text-primary">
                {subdomain}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-text-primary sm:text-5xl">
              خوش اومدی به
              <span className="text-primary"> سینمای {subdomain}</span>
            </h1>

            <p className="mt-4 text-sm leading-7 text-text-secondary sm:text-base">
              فیلم مورد نظرت رو انتخاب کن، صندلی دلخواهت رو روی نقشه زنده بردار و آنلاین بلیت بگیر.
            </p>

            <form
              onSubmit={handleTenantSearch}
              className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-border-subtle bg-bg-surface p-2 shadow-2xl shadow-black/10 dark:shadow-black/40 focus-within:border-primary/70"
            >
              <Search className="mr-2 h-5 w-5 shrink-0 text-text-secondary" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی فیلم در این سینما..."
                className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-secondary focus:outline-none"
              />
              <Button type="submit" size="md">
                جستجو
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to="/movies">
                <Button size="sm">
                  <Ticket className="h-4 w-4" />
                  <span>مشاهده فیلم‌های در حال اکران</span>
                </Button>
              </Link>

              <a href={getPortalUrl()}>
                <Button variant="ghost" size="sm">
                  <ArrowRight className="h-4 w-4" />
                  <span>تغییر سینما (بازگشت به پورتال)</span>
                </Button>
              </a>
            </div>
          </div>
        </section>

        {/* لیست شعبه‌های همین سینما */}
        <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <CinemaBranchesSection schemaName={subdomain} />
        </div>
      </div>
    );
  }

  // حالت ۱: دامنه اصلی پورتال (lvh.me:3000)
  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-96 w-[46rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
      />

      <section className="relative mx-auto max-w-7xl px-4 pb-14 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-surface/90 px-3.5 py-1.5 text-xs font-medium text-text-secondary">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span>پلتفرم یکپارچه رزرو بلیت و مدیریت سینماها</span>
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-text-primary sm:text-5xl">
            سینمای مورد نظرت رو انتخاب کن و
            <span className="text-primary"> در چند ثانیه </span>
            بلیت بگیر
          </h1>

          <p className="mt-4 text-sm leading-7 text-text-secondary sm:text-base">
            روی هر سینما کلیک کن تا مستقیم وارد فضای اختصاصی، لیست فیلم‌ها و نقشه زنده صندلی‌های همون سینما بشی.
          </p>

          <div className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-border-subtle bg-bg-surface p-2 shadow-2xl shadow-black/10 dark:shadow-black/40 focus-within:border-primary/70">
            <Search className="mr-2 h-5 w-5 shrink-0 text-text-secondary" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی نام سینما (مثلاً آزادی، کوروش...)"
              className="w-full bg-transparent text-sm text-text-primary placeholder:text-text-secondary focus:outline-none"
            />
            {query && (
              <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
                پاک کردن
              </Button>
            )}
          </div>
        </div>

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

      <PortalCinemasSection searchQuery={query} />
      <HomeMoviesSection />
    </div>
  );
}