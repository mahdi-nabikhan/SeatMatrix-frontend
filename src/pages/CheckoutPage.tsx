import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Clock, Loader2, Tag, Ticket, Trash2 } from "lucide-react";
import { useCart, useCheckout, useReleaseCart } from "@/features/orders/hooks";
import type { HoldSeatsResponse } from "@/features/orders/types";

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

  const [couponCode, setCouponCode] = useState("");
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

  const handleCheckout = async () => {
    setErrorMsg(null);
    try {
      const order = await checkoutMutation.mutateAsync({
        coupon_code: couponCode.trim() || undefined,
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
          {state?.holdData?.estimated_total !== undefined && (
            <div className="flex justify-between border-t border-border-subtle pt-3">
              <span>مبلغ تخمینی:</span>
              <span className="text-base font-extrabold text-primary tabular-nums">
                {formatPrice(state.holdData.estimated_total)}
              </span>
            </div>
          )}
        </div>

        {/* Coupon Input */}
        <div className="mt-6">
          <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-text-secondary">
            <Tag className="h-3.5 w-3.5 text-primary" />
            <span>کد تخفیف (اختیاری)</span>
          </label>
          <input
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="مثلاً: WELCOME20"
            className="w-full rounded-xl border border-border-subtle bg-bg-main px-4 py-2.5 text-sm text-text-primary outline-none focus:border-primary"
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