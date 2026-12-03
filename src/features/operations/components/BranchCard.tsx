import { Link } from "react-router-dom";
import { ArrowUpLeft, Building, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buildTenantUrl, isTenantDomain } from "@/lib/tenant";
import type { CinemaBranchListItem } from "../types";

interface BranchCardProps {
  branch: CinemaBranchListItem;
  schemaName?: string;
}

export function BranchCard({ branch, schemaName }: BranchCardProps) {
  const onTenant = isTenantDomain();
  const externalBranchUrl =
    !onTenant && schemaName && schemaName !== "public"
      ? buildTenantUrl(schemaName, `/branches/${branch.id}`)
      : null;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface transition-all hover:-translate-y-1 hover:border-primary/50">
      {/* Cover */}
      <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-bg-elevated via-bg-surface to-primary/15">
        {branch.cover_image ? (
          <img
            src={branch.cover_image}
            alt={branch.branch_name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <Building className="h-10 w-10 text-text-secondary/40" />
        )}

        <span
          className={`absolute right-3 top-3 rounded-lg px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm ${
            branch.is_active
              ? "bg-emerald-500/20 text-emerald-400"
              : "bg-bg-main/80 text-text-secondary"
          }`}
        >
          {branch.is_active ? "فعال" : "غیرفعال"}
        </span>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-bold text-text-primary transition-colors group-hover:text-primary">
          {branch.branch_name}
        </h3>

        <div className="mt-3 space-y-2 text-xs text-text-secondary">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              {branch.province}، {branch.city}
            </span>
          </div>

          {branch.phone_number && (
            <div className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span dir="ltr">{branch.phone_number}</span>
            </div>
          )}
        </div>

        <div className="mt-5">
          {externalBranchUrl ? (
            <a href={externalBranchUrl} className="block">
              <Button variant="secondary" size="sm" className="w-full">
                <span>مشاهده شعبه و سالن‌ها</span>
                <ArrowUpLeft className="h-4 w-4" />
              </Button>
            </a>
          ) : (
            <Link to={`/branches/${branch.id}`} className="block">
              <Button variant="secondary" size="sm" className="w-full">
                <span>مشاهده شعبه و سالن‌ها</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}