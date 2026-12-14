import { useState } from "react";
import { MapPin } from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import { useBranches } from "../hooks";
import { BranchCard } from "./BranchCard";

interface CinemaBranchesSectionProps {
  schemaName?: string;
}

export function CinemaBranchesSection({ schemaName }: CinemaBranchesSectionProps) {
  const [page, setPage] = useState(1);
  const canFetch = Boolean(schemaName && schemaName !== "public");
  const { data, isLoading, isError, isFetching } = useBranches(schemaName, page, canFetch);

  const branches = data?.results ?? [];
  const totalCount = data?.count ?? 0;

  return (
    <section className="mt-10">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-extrabold text-text-primary">شعبه‌های این سینما</h2>
          {!isLoading && !isError && (
            <span className="rounded-full bg-bg-surface px-2.5 py-0.5 text-xs text-text-secondary tabular-nums">
              {totalCount}
            </span>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-xs text-red-400">
          خطا در دریافت لیست شعبه‌ها. مطمئن شوید دامنه{" "}
          <span dir="ltr" className="font-bold">
            {schemaName}.lvh.me
          </span>{" "}
          در جدول CinemaDomain ثبت شده و CORS آن باز است.
        </div>
      ) : branches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 px-6 py-12 text-center text-xs text-text-secondary">
          هنوز شعبه‌ای برای این سینما ثبت نشده است.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {branches.map((branch) => (
              <BranchCard key={branch.id} branch={branch} schemaName={schemaName} />
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalCount={totalCount}
            hasNext={Boolean(data?.next)}
            hasPrevious={Boolean(data?.previous)}
            onPageChange={setPage}
            isFetching={isFetching}
          />
        </>
      )}
    </section>
  );
}