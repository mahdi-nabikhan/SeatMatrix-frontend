import { Link, useParams } from "react-router-dom";
import { ArrowRight, ArrowUpLeft, Building2, Calendar, Mail, Phone, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCinemaDetail } from "@/features/cinemas/hooks";
import { CinemaBranchesSection } from "@/features/operations/components/CinemaBranchesSection";
import { buildTenantUrl } from "@/lib/tenant";

export function CinemaDetailPage() {
  const { id } = useParams();
  const { data: cinema, isLoading, isError } = useCinemaDetail(id);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-72 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface" />
      </div>
    );
  }

  if (isError || !cinema) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <p className="text-sm text-red-400">اطلاعات این سینما پیدا نشد.</p>
        <Link to="/cinemas" className="mt-4 inline-block text-xs text-primary hover:underline">
          بازگشت به لیست سینماها
        </Link>
      </div>
    );
  }

  const tenantUrl =
    cinema.schema_name && cinema.schema_name !== "public"
      ? buildTenantUrl(cinema.schema_name)
      : null;

  const createdDate = cinema.created_at
    ? new Date(cinema.created_at).toLocaleDateString("fa-IR")
    : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/cinemas"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-primary"
      >
        <ArrowRight className="h-4 w-4" />
        <span>بازگشت به لیست سینماها</span>
      </Link>

      {/* Cinema Header Card */}
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
        <div className="relative flex h-60 items-center justify-center bg-gradient-to-br from-bg-elevated via-bg-surface to-primary/20">
          {cinema.image ? (
            <img src={cinema.image} alt={cinema.name} className="h-full w-full object-cover" />
          ) : (
            <Building2 className="h-16 w-16 text-text-secondary/40" />
          )}

          {cinema.schema_name && (
            <span
              dir="ltr"
              className="absolute left-4 top-4 rounded-lg bg-bg-main/85 px-3 py-1 text-xs font-medium text-text-primary backdrop-blur-sm"
            >
              {cinema.schema_name}
            </span>
          )}
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-text-primary">{cinema.name}</h1>
              {createdDate && (
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-text-secondary">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  <span>عضویت از {createdDate}</span>
                </div>
              )}
            </div>

            {tenantUrl && (
              <a href={tenantUrl}>
                <Button>
                  <span>ورود به پنل سینما</span>
                  <ArrowUpLeft className="h-4 w-4" />
                </Button>
              </a>
            )}
          </div>

          <p className="mt-5 whitespace-pre-line text-sm leading-8 text-text-secondary">
            {cinema.description || "توضیحاتی برای این سینما ثبت نشده است."}
          </p>

          {cinema.manager && (
            <div className="mt-8 rounded-xl border border-border-subtle bg-bg-main/70 p-4">
              <h2 className="mb-3 text-xs font-bold text-text-primary">اطلاعات مدیر سینما</h2>
              <div className="grid grid-cols-1 gap-3 text-xs text-text-secondary sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  <span dir="ltr">{cinema.manager.user.username}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary" />
                  <span dir="ltr">{cinema.manager.user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-primary" />
                  <span dir="ltr">{cinema.manager.user.phone_number}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cinema Branches List */}
      <CinemaBranchesSection schemaName={cinema.schema_name} />
    </div>
  );
}