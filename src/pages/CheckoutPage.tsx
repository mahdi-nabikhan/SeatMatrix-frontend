import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Clock, Loader2, Ticket, Trash2 } from "lucide-react";
import { useCart, useCheckout, useReleaseCart } from "@/features/orders/hooks";
import type { HoldSeatsResponse } from "@/features/orders/types";
import { promotionApi } from "@/features/promotions/api";
import { PromoCodeBox } from "@/features/promotions/components/PromoCodeBox";
import type { PromoPreviewResponse } from "@/features/promotions/types";

interface CheckoutLocationState {
  holdData?: HoldSeatsResponse;
  showtimeTitle?: string;
  hallName?: string;
  branchName?: string;
  startTime?: string;
}

function formatPrice(price: number | string) {
  return `${new Intl.NumberFormat("fa-IR").format(Number(price) || 0)} تومان`;
}

function formatCountdown(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as CheckoutLocationState | null) ?? null;

  const { data: cartData, isLoading } = useCart();
  const checkoutMutation = useCheckout();
  const releaseCartMutation = useReleaseCart();

  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [promoPreview, setPromoPreview] = useState<PromoPreviewResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(state?.holdData?.expires_in_seconds ?? 600);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const activeCart =
    cartData?.cart ??
    (state?.holdData
      ? {
          showtime_id: state.holdData.showtime_id,
          seat_ids: state.holdData.seat_ids,
        }
      : null);

  const seatKey = activeCart?.seat_ids.join(",") ?? "";

  // پیش‌نمایش خودکار برای محاسبه مبلغ دقیق و تخفیف‌های خودکار روز هفته
  useEffect(() => {
    if (!activeCart || activeCart.seat_ids.length === 0) return;

    let cancelled = false;
    promotionApi
      .previewCartPromotion({})
      .then((data) => {
        if (!cancelled) {
          setPromoPreview(data);
        }
      })
      .catch(() => {
        // در صورت انقضای سبد خرید، خطا هنگام checkout نمایش داده می‌شود
      });

    return () => {
      cancelled = true;
    };
  }, [activeCart?.showtime_id, seatKey]);

  const handleClearCoupon = () => {
    setAppliedCoupon("");
    promotionApi
      .previewCartPromotion({})
      .then((data) => setPromoPreview(data))
      .catch(() => setPromoPreview(null));
  };

  const handleCheckout = async () => {
    setErrorMsg(null);
    try {
      const order = await checkoutMutation.mutateAsync({
        coupon_code: appliedCoupon || undefined,
      });
      navigate(`/orders/${order.order_number}`, { replace: true });
    } catch (err: any) {
      if (err?.response?.status === 401) {
        navigate("/login", { state: { from: "/checkout" } });
        return;
      }
      const detail =
        err?.response?.data?.detail ||
        (Array.isArray(err?.response?.data) ? err.response.data[0] : null) ||
        "خطا در ثبت نهایی سفارش.";
      setErrorMsg(String(detail));
    }
  };

  const handleCancel = async () => {
    await releaseCartMutation.mutateAsync();
    if (activeCart?.showtime_id) {
      navigate(`/showtimes/${activeCart.showtime_id}`);
    } else {
      navigate("/");
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="h-72 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface" />
      </div>
    );
  }

  if (!activeCart || activeCart.seat_ids.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-sm text-text-secondary">
          سبد خرید شما خالی است یا مهلت رزرو صندلی‌ها به پایان رسیده است.
        </p>
        <Link to="/" className="mt-4 inline-block text-xs font-bold text-primary hover:underline">
          بازگشت به صفحه اصلی
        </Link>
      </div>
    );
  }

  const totalAmount = promoPreview?.total_amount ?? state?.holdData?.estimated_total;
  const discountAmount = Number(promoPreview?.discount_amount ?? 0);
  const finalAmount = promoPreview?.final_amount ?? totalAmount;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-border-subtle bg-bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-extrabold text-text-primary">تأیید و ثبت نهایی سفارش</h1>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold tabular-nums ${
              secondsLeft <= 60
                ? "bg-red-500/15 text-red-400"
                : "bg-amber-500/15 text-amber-400"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>مهلت باقی‌مانده: {formatCountdown(secondsLeft)}</span>
          </div>
        </div>

        {/* Order Info */}
        <div className="mt-5 space-y-2.5 text-sm text-text-secondary">
          {state?.showtimeTitle && (
            <div className="flex justify-between">
              <span>فیلم:</span>
              <span className="font-bold text-text-primary">{state.showtimeTitle}</span>
            </div>
          )}
          {state?.branchName && (
            <div className="flex justify-between">
              <span>شعبه / سالن:</span>
              <span className="font-medium text-text-primary">
                {state.branchName} — {state.hallName}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span>تعداد صندلی‌های رزروشده:</span>
            <span className="font-bold text-text-primary tabular-nums">
              {activeCart.seat_ids.length} صندلی
            </span>
          </div>

          {totalAmount !== undefined && (
            <div className="space-y-2 border-t border-border-subtle pt-3">
              <div className="flex justify-between">
                <span>جمع کل:</span>
                <span className="font-bold text-text-primary tabular-nums">
                  {formatPrice(totalAmount)}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>
                    تخفیف{promoPreview?.applied_name ? ` (${promoPreview.applied_name})` : ""}:
                  </span>
                  <span className="font-bold tabular-nums">- {formatPrice(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between pt-1">
                <span className="font-bold text-text-primary">مبلغ قابل پرداخت:</span>
                <span className="text-base font-extrabold text-primary tabular-nums">
                  {formatPrice(finalAmount ?? totalAmount)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Promo Code Box */}
        <div className="mt-6">
          <PromoCodeBox
            disabled={checkoutMutation.isPending || secondsLeft === 0}
            appliedCode={appliedCoupon}
            preview={promoPreview}
            onApplied={(code, data) => {
              setAppliedCoupon(code);
              setPromoPreview(data);
              setErrorMsg(null);
            }}
            onCleared={handleClearCoupon}
          />
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-400">
            {errorMsg}
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5">
          <button
            type="button"
            disabled={releaseCartMutation.isPending}
            onClick={handleCancel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle px-4 py-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-red-500/40 hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
            <span>انصراف و آزادسازی صندلی‌ها</span>
          </button>

          <button
            type="button"
            disabled={checkoutMutation.isPending || secondsLeft === 0}
            onClick={handleCheckout}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {checkoutMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>ثبت نهایی سفارش</span>
          </button>
        </div>
      </div>
    </div>
  );
}