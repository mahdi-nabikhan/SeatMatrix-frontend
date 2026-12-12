import { useState, type FormEvent } from "react";
import { Loader2, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { usePromoPreview } from "../hooks";
import type { PromoPreviewResponse } from "../types";

interface PromoCodeBoxProps {
  disabled?: boolean;
  appliedCode: string;
  preview: PromoPreviewResponse | null;
  onApplied: (code: string, preview: PromoPreviewResponse) => void;
  onCleared: () => void;
}

function formatPrice(price: number | string) {
  return `${new Intl.NumberFormat("fa-IR").format(Number(price) || 0)} تومان`;
}

export function PromoCodeBox({
  disabled = false,
  appliedCode,
  preview,
  onApplied,
  onCleared,
}: PromoCodeBoxProps) {
  const [codeInput, setCodeInput] = useState(appliedCode);
  const promoPreview = usePromoPreview();

  const handleApply = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) return;

    promoPreview.mutate(
      { coupon_code: cleaned },
      {
        onSuccess: (data) => {
          onApplied(cleaned, data);
        },
      }
    );
  };

  const handleClear = () => {
    setCodeInput("");
    onCleared();
  };

  const hasDiscount = preview && Number(preview.discount_amount) > 0;

  return (
    <div className="space-y-2.5 rounded-xl border border-border-subtle bg-bg-main p-3.5">
      <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary">
        <Tag className="h-3.5 w-3.5 text-primary" />
        <span>کد تخفیف</span>
      </div>

      <form onSubmit={handleApply} className="flex items-center gap-2">
        <div className="flex-1">
          <Input
            id="promo-code"
            type="text"
            dir="ltr"
            placeholder="مثلاً YALDA"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            disabled={disabled || promoPreview.isPending}
          />
        </div>

        <Button
          type="submit"
          disabled={disabled || promoPreview.isPending || !codeInput.trim()}
          className="shrink-0"
        >
          {promoPreview.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "اعمال"
          )}
        </Button>

        {appliedCode && (
          <button
            type="button"
            onClick={handleClear}
            title="حذف کد تخفیف"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle text-text-secondary hover:border-red-500/40 hover:text-red-400"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {hasDiscount && (
        <div className="flex items-center justify-between rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">
          <span>
            تخفیف اعمال شد{preview.applied_name ? ` (${preview.applied_name})` : ""}
          </span>
          <span className="font-bold tabular-nums">
            - {formatPrice(preview.discount_amount)}
          </span>
        </div>
      )}
    </div>
  );
}