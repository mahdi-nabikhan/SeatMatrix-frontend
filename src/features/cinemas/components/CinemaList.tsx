import { Link } from "react-router-dom";
import { Building2, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCinemas } from "../hooks";
import { CinemaCard } from "./CinemaCard";

export function CinemaList() {
  const { data, isLoading, isError } = useCinemas();
  const cinemas = data?.results ?? [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-72 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-sm text-red-400">
        خطا در دریافت لیست سینماها. لطفاً از روشن بودن بک‌اند مطمئن شوید.
      </div>
    );
  }

  if (cinemas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 px-6 py-16 text-center">
        <Building2 className="mb-3 h-10 w-10 text-text-secondary/50" />
        <h3 className="text-base font-bold text-text-primary">هنوز سینمایی ثبت نشده است</h3>
        <p className="mt-1 text-xs text-text-secondary">
          اولین سینمای مجموعه رو همین الان اضافه کن.
        </p>
        <Link to="/manager/register" className="mt-5">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            <span>ثبت سینمای جدید</span>
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {cinemas.map((cinema, idx) => (
        <CinemaCard key={cinema.id ?? `${cinema.name}-${idx}`} cinema={cinema} />
      ))}
    </div>
  );
}