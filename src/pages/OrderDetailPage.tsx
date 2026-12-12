import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Clock, CreditCard, Crown, Loader2, Ticket, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useOrderDetail } from "@/features/orders/hooks";
import { useRequestPayment } from "@/features/payments/hooks";

function formatPrice(price: number | string) {
  return `${new Intl.NumberFormat("fa-IR").format(Number(price) || 0)} تومان`;
}

export function OrderDetailPage() {
  const { orderNumber } = useParams();
  const { data: order, isLoading, isError } = useOrderDetail(orderNumber);
  const requestPayment = useRequestPayment();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="h-80 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-sm text-red-400">سفارش مورد نظر یافت نشد.</p>
        <Link to="/" className="mt-4 inline-block text-xs text-primary hover:underline">
          بازگشت به صفحه اصلی
        </Link>
      </div>
    );
  }

  const isPaid = order.status === "PAID";
  const isPending = order.status === "PENDING";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-border-subtle bg-bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
          <div>
            <span className="text-xs text-text-secondary">شماره سفارش</span>
            <h1 className="mt-1 font-mono text-xl font-extrabold text-text-primary">
              {order.order_number}
            </h1>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
              isPaid
                ? "bg-emerald-500/15 text-emerald-400"
                : isPending
                  ? "bg-amber-500/15 text-amber-400"
                  : "bg-red-500/15 text-red-400"
            }`}
          >
            {isPaid ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : isPending ? (
              <Clock className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            <span>{order.status_display}</span>
          </span>
        </div>

        {/* Amounts */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border-subtle bg-bg-main p-3.5">
            <span className="block text-[11px] text-text-secondary">جمع کل</span>
            <span className="mt-1 block text-sm font-bold text-text-primary tabular-nums">
              {formatPrice(order.total_amount)}
            </span>
          </div>
          <div className="rounded-xl border border-border-subtle bg-bg-main p-3.5">
            <span className="block text-[11px] text-text-secondary">تخفیف</span>
            <span className="mt-1 block text-sm font-bold text-emerald-400 tabular-nums">
              {formatPrice(order.discount_amount)}
            </span>
          </div>
          <div className="rounded-xl border border-primary/30 bg-primary/10 p-3.5">
            <span className="block text-[11px] text-text-secondary">مبلغ نهایی</span>
            <span className="mt-1 block text-sm font-extrabold text-primary tabular-nums">
              {formatPrice(order.final_amount)}
            </span>
          </div>
        </div>

        {/* Tickets */}
        <div className="mt-6">
          <div className="mb-3 flex items-center gap-2">
            <Ticket className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-text-primary">
              بلیط‌ها ({order.tickets.length})
            </h2>
          </div>

          <div className="space-y-3">
            {order.tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg-main p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-xs font-extrabold text-primary tabular-nums">
                    {ticket.row_label}
                    {ticket.seat_number}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-text-primary">
                      <span>
                        ردیف {ticket.row_label} — صندلی {ticket.seat_number}
                      </span>
                      {ticket.is_vip && <Crown className="h-3.5 w-3.5 text-amber-400" />}
                    </div>
                    <span className="font-mono text-[11px] text-text-secondary">
                      کد بلیط: {ticket.ticket_code}
                    </span>
                  </div>
                </div>

                <span className="text-xs font-bold text-text-primary tabular-nums">
                  {formatPrice(ticket.price)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Action */}
        {isPending && (
          <div className="mt-6 border-t border-border-subtle pt-5">
            <Button
              type="button"
              className="flex w-full items-center justify-center gap-2"
              disabled={requestPayment.isPending}
              onClick={() => requestPayment.mutate(order.order_number)}
            >
              {requestPayment.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>در حال انتقال به درگاه زرین‌پال...</span>
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  <span>پرداخت آنلاین ({formatPrice(order.final_amount)})</span>
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}