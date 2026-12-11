import { Link } from "react-router-dom";
import { CheckCircle2, Clock, Receipt, Ticket, XCircle } from "lucide-react";
import { useOrders } from "@/features/orders/hooks";

function formatPrice(price: number | string) {
  return `${new Intl.NumberFormat("fa-IR").format(Number(price) || 0)} تومان`;
}

function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoDate));
}

export function OrdersPage() {
  const { data: orders, isLoading, isError } = useOrders();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-sm text-red-400">خطا در دریافت لیست سفارش‌ها.</p>
        <Link to="/login" className="mt-4 inline-block text-xs text-primary hover:underline">
          ورود به حساب کاربری
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center gap-2.5">
        <Receipt className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-extrabold text-text-primary">سفارش‌های من</h1>
        {orders && (
          <span className="rounded-full bg-bg-surface px-2.5 py-0.5 text-xs text-text-secondary tabular-nums">
            {orders.length}
          </span>
        )}
      </div>

      {!orders || orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 p-12 text-center">
          <Ticket className="mx-auto h-10 w-10 text-text-secondary/40" />
          <p className="mt-3 text-sm text-text-secondary">هنوز سفارشی ثبت نکرده‌اید.</p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-xl bg-primary px-5 py-2 text-xs font-bold text-white hover:opacity-90"
          >
            مشاهده سینماها و سانس‌ها
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isPaid = order.status === "PAID";
            const isPending = order.status === "PENDING";

            return (
              <Link
                key={order.id}
                to={`/orders/${order.order_number}`}
                className="group block rounded-2xl border border-border-subtle bg-bg-surface p-5 transition-all hover:border-primary/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-sm font-extrabold text-text-primary group-hover:text-primary">
                      {order.order_number}
                    </span>
                    <p className="mt-1 text-xs text-text-secondary tabular-nums">
                      {formatDate(order.created_at)}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold ${
                      isPaid
                        ? "bg-emerald-500/15 text-emerald-400"
                        : isPending
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {isPaid ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : isPending ? (
                      <Clock className="h-3.5 w-3.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    <span>{order.status_display}</span>
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-text-secondary">صندلی‌ها:</span>
                    {order.tickets.map((t) => (
                      <span
                        key={t.id}
                        className="rounded-md bg-bg-main px-2 py-0.5 font-bold text-text-primary tabular-nums"
                      >
                        {t.row_label}
                        {t.seat_number}
                      </span>
                    ))}
                  </div>

                  <span className="font-extrabold text-primary tabular-nums">
                    {formatPrice(order.final_amount)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}