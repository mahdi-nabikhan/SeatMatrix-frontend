import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useVerifyPayment } from "@/features/payments/hooks";
import { getApiErrorMessage } from "@/lib/errors";

export function PaymentCallbackPage() {
  const [searchParams] = useSearchParams();
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status") ?? "";

  const { data: tx, isLoading, isError, error } = useVerifyPayment(authority, status);

  if (!authority) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-border-subtle bg-bg-surface p-8">
          <XCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
          <h1 className="text-lg font-extrabold text-text-primary">پارامتر پرداخت نامعتبر است</h1>
          <p className="mt-2 text-xs text-text-secondary">
            کد پیگیری (Authority) از درگاه دریافت نشد.
          </p>
          <Link to="/" className="mt-6 block">
            <Button className="w-full">بازگشت به صفحه اصلی</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-border-subtle bg-bg-surface p-8">
          <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-primary" />
          <h1 className="text-lg font-bold text-text-primary">در حال تایید پرداخت...</h1>
          <p className="mt-2 text-xs text-text-secondary">
            لطفاً تا تکمیل استعلام از زرین‌پال صفحه را نبندید.
          </p>
        </div>
      </div>
    );
  }

  if (isError || !tx) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-border-subtle bg-bg-surface p-8">
          <XCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
          <h1 className="text-lg font-extrabold text-text-primary">خطا در استعلام پرداخت</h1>
          <p className="mt-2 text-xs text-text-secondary">
            {getApiErrorMessage(error, "امکان بررسی وضعیت تراکنش وجود نداشت.")}
          </p>
          <Link to="/" className="mt-6 block">
            <Button className="w-full">بازگشت به صفحه اصلی</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isSuccess = tx.status === "SUCCESS";

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-border-subtle bg-bg-surface p-8 text-center shadow-2xl shadow-black/30">
        {isSuccess ? (
          <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-emerald-500" />
        ) : (
          <XCircle className="mx-auto mb-4 h-14 w-14 text-red-500" />
        )}

        <h1 className="text-xl font-extrabold text-text-primary">
          {isSuccess ? "پرداخت با موفقیت انجام شد" : "پرداخت ناموفق بود"}
        </h1>

        {tx.response_message && (
          <p className="mt-2 text-xs text-text-secondary">{tx.response_message}</p>
        )}

        <div className="mt-6 space-y-2.5 rounded-xl border border-border-subtle bg-bg-main p-4 text-right text-xs">
          <div className="flex items-center justify-between">
            <span className="text-text-secondary">شماره سفارش</span>
            <span className="font-mono font-bold text-text-primary" dir="ltr">
              {tx.order_number}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-text-secondary">مبلغ</span>
            <span className="font-bold text-text-primary">
              {Number(tx.amount).toLocaleString("fa-IR")} تومان
            </span>
          </div>

          {tx.ref_id && (
            <div className="flex items-center justify-between">
              <span className="text-text-secondary">کد رهگیری زرین‌پال</span>
              <span className="font-mono font-bold text-emerald-400" dir="ltr">
                {tx.ref_id}
              </span>
            </div>
          )}

          {tx.card_pan && (
            <div className="flex items-center justify-between">
              <span className="text-text-secondary">شماره کارت</span>
              <span className="font-mono text-text-primary" dir="ltr">
                {tx.card_pan}
              </span>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <Link to={`/orders/${tx.order_number}`}>
            <Button className="w-full">
              {isSuccess ? "مشاهده بلیت و جزئیات سفارش" : "بازگشت به سفارش و تلاش مجدد"}
            </Button>
          </Link>
          <Link
            to="/"
            className="text-xs font-medium text-text-secondary hover:text-text-primary"
          >
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    </div>
  );
}