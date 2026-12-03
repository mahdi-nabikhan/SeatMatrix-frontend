import { Link } from "react-router-dom";
import { ArrowUpLeft, Building2, Calendar, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buildTenantUrl } from "@/lib/tenant";
import type { CinemaListItem } from "../types";

interface CinemaCardProps {
  cinema: CinemaListItem;
}

export function CinemaCard({ cinema }: CinemaCardProps) {
  const createdDate = cinema.created_at
    ? new Date(cinema.created_at).toLocaleDateString("fa-IR")
    : null;

  const tenantUrl =
    cinema.schema_name && cinema.schema_name !== "public"
      ? buildTenantUrl(cinema.schema_name)
      : null;

  const detailPath = cinema.id ? `/cinemas/${cinema.id}` : null;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface transition-all hover:-translate-y-1 hover:border-primary/50">
      {/* Banner / Image */}
      {detailPath ? (
        <Link
          to={detailPath}
          className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-bg-elevated via-bg-surface to-primary/15"
        >
          {cinema.image ? (
            <img
              src={cinema.image}
              alt={cinema.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <Building2 className="h-12 w-12 text-text-secondary/40" />
          )}

          {cinema.schema_name && (
            <span
              dir="ltr"
              className="absolute left-3 top-3 rounded-lg bg-bg-main/85 px-2.5 py-1 text-[11px] font-medium text-text-primary backdrop-blur-sm"
            >
              {cinema.schema_name}
            </span>
          )}
        </Link>
      ) : (
        <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-bg-elevated via-bg-surface to-primary/15">
          {cinema.image ? (
            <img src={cinema.image} alt={cinema.name} className="h-full w-full object-cover" />
          ) : (
            <Building2 className="h-12 w-12 text-text-secondary/40" />
          )}
        </div>
      )}

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        {detailPath ? (
          <Link to={detailPath}>
            <h3 className="text-base font-bold text-text-primary transition-colors group-hover:text-primary">
              {cinema.name}
            </h3>
          </Link>
        ) : (
          <h3 className="text-base font-bold text-text-primary">{cinema.name}</h3>
        )}

        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-6 text-text-secondary">
          {cinema.description || "توضیحاتی برای این سینما ثبت نشده است."}
        </p>

        {createdDate && (
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-text-secondary">
            <Calendar className="h-3.5 w-3.5" />
            <span>عضویت از {createdDate}</span>
          </div>
        )}

        <div className="mt-4 flex items-center gap-2">
          {tenantUrl ? (
            <a href={tenantUrl} className="flex-1">
              <Button type="button" size="sm" className="w-full">
                <span>ورود به سینما</span>
                <ArrowUpLeft className="h-4 w-4" />
              </Button>
            </a>
          ) : detailPath ? (
            <Link to={detailPath} className="flex-1">
              <Button type="button" variant="secondary" size="sm" className="w-full">
                مشاهده جزئیات
              </Button>
            </Link>
          ) : null}

          {tenantUrl && detailPath && (
            <Link to={detailPath} title="اطلاعات سینما">
              <Button type="button" variant="secondary" size="sm">
                <Info className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}