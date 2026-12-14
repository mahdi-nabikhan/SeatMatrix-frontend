import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Crown,
  Loader2,
  Mail,
  Phone,
  Receipt,
  Ticket,
  Trash2,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { CustomerOrder } from "@/features/customer/customerApi";
import {
  useCustomerOrders,
  useCustomerProfile,
  useDeleteCustomerProfile,
  useRetryOrderPayment,
  useUpdateCustomerProfile,
} from "@/features/customer/customerHooks";

type CustomerTab = "tickets" | "profile";

function formatPrice(value: string | number): string {
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return `${num.toLocaleString("fa-IR")} تومان`;
}

function formatPersianDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

function getOrderStatusBadge(status: string) {
  const normalized = status.toUpperCase();
  if (normalized === "PAID" || normalized === "COMPLETED") {
    return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
  }
  if (normalized === "PENDING") {
    return "bg-amber-500/15 text-amber-400 border-amber-500/30";
  }
  return "bg-red-500/15 text-red-400 border-red-500/30";
}

export function CustomerPanelPage() {
  const [activeTab, setActiveTab] = useState<CustomerTab>("tickets");
  const { data: profile } = useCustomerProfile();

  const fullName = [profile?.firstname, profile?.last_name].filter(Boolean).join(" ").trim();

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-bg-surface p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-text-primary">
              {fullName || profile?.user?.username || "پنل کاربری"}
            </h1>
            <p className="text-xs text-text-secondary">
              مشاهده بلیط‌های خریداری‌شده، سوابق سفارش و مدیریت اطلاعات حساب کاربری
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("tickets")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
              activeTab === "tickets"
                ? "bg-primary text-white"
                : "bg-bg-main text-text-secondary hover:text-text-primary"
            }`}
          >
            <Ticket className="h-4 w-4" />
            <span>بلیط‌ها و سفارش‌های من</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
              activeTab === "profile"
                ? "bg-primary text-white"
                : "bg-bg-main text-text-secondary hover:text-text-primary"
            }`}
          >
            <User className="h-4 w-4" />
            <span>اطلاعات پروفایل</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "tickets" ? <CustomerOrdersSection /> : <CustomerProfileSection />}
    </div>
  );
}

/* ==================== 1. Orders & Tickets Section ==================== */

function CustomerOrdersSection() {
  const { data: orders = [], isLoading, isError } = useCustomerOrders();
  const retryPayment = useRetryOrderPayment();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-44 animate-pulse rounded-2xl bg-bg-surface" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs font-bold text-red-400">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>خطا در دریافت لیست سفارش‌ها. لطفاً صفحه را مجدداً بارگذاری کنید.</span>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 px-6 py-14 text-center">
        <Receipt className="mx-auto mb-3 h-10 w-10 text-text-secondary/50" />
        <p className="text-sm font-bold text-text-primary">هنوز سفارشی ثبت نکرده‌اید</p>
        <p className="mt-1 text-xs text-text-secondary">
          پس از خرید بلیط، کد رهگیری و جزئیات صندلی‌های شما در این بخش نمایش داده می‌شود.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          isPaying={retryPayment.isPending && retryPayment.variables === order.order_number}
          onPay={() => retryPayment.mutate(order.order_number)}
        />
      ))}
    </div>
  );
}

function OrderCard({
  order,
  isPaying,
  onPay,
}: {
  order: CustomerOrder;
  isPaying: boolean;
  onPay: () => void;
}) {
  const isPending = order.status.toUpperCase() === "PENDING";
  const hasDiscount = Number(order.discount_amount) > 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
      {/* Order Top Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-bg-main/60 px-5 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <span className="text-[11px] text-text-secondary">شماره سفارش: </span>
            <span dir="ltr" className="font-mono text-sm font-extrabold text-text-primary">
              {order.order_number}
            </span>
          </div>

          <span
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${getOrderStatusBadge(
              order.status
            )}`}
          >
            {order.status_display || order.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
          <span>{formatPersianDate(order.created_at)}</span>

          {isPending && (
            <Button type="button" size="sm" disabled={isPaying} onClick={onPay}>
              {isPaying ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CreditCard className="h-3.5 w-3.5" />
              )}
              <span>تکمیل پرداخت</span>
            </Button>
          )}
        </div>
      </div>

      {/* Tickets List */}
      <div className="p-5">
        {order.tickets.length === 0 ? (
          <p className="text-xs text-text-secondary">جزئیات بلیطی برای این سفارش ثبت نشده است.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {order.tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="flex flex-col justify-between rounded-xl border border-dashed border-border-subtle bg-bg-main p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-lg bg-primary/15 px-2.5 py-1 font-mono text-xs font-extrabold text-primary">
                      ردیف {ticket.row_label} • صندلی {ticket.seat_number}
                    </span>
                    {ticket.is_vip && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                        <Crown className="h-3 w-3" />
                        VIP
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-border-subtle/70 pt-2.5 text-xs">
                  <span className="text-text-secondary">کد بلیط:</span>
                  <span dir="ltr" className="font-mono font-bold text-text-primary">
                    {ticket.ticket_code}
                  </span>
                </div>

                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="text-text-secondary">مبلغ بلیط:</span>
                  <span className="font-bold text-text-primary tabular-nums">
                    {formatPrice(ticket.price)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Financial Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-end gap-5 border-t border-border-subtle pt-3.5 text-xs tabular-nums">
          <div className="text-text-secondary">
            مبلغ کل: <span className="font-bold text-text-primary">{formatPrice(order.total_amount)}</span>
          </div>
          {hasDiscount && (
            <div className="text-emerald-400">
              تخفیف: <span className="font-bold">{formatPrice(order.discount_amount)}</span>
            </div>
          )}
          <div className="text-sm font-extrabold text-primary">
            مبلغ نهایی: {formatPrice(order.final_amount)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 2. Profile Settings Section ==================== */

function CustomerProfileSection() {
  const { data: profile, isLoading } = useCustomerProfile();
  const updateProfile = useUpdateCustomerProfile();
  const deleteProfile = useDeleteCustomerProfile();

  const [firstname, setFirstname] = useState("");
  const [lastName, setLastName] = useState("");
  const [age, setAge] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFirstname(profile.firstname ?? "");
    setLastName(profile.last_name ?? "");
    setAge(profile.age !== null && profile.age !== undefined ? String(profile.age) : "");
  }, [profile]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSavedNotice(false);
    updateProfile.mutate(
      {
        firstname: firstname.trim(),
        last_name: lastName.trim(),
        age: age.trim() === "" ? null : Number(age),
      },
      {
        onSuccess: () => {
          setSavedNotice(true);
        },
      }
    );
  };

  const handleDeleteAccount = () => {
    if (
      window.confirm(
        "آیا از حذف دائمی حساب کاربری خود مطمئن هستید؟ این عملیات قابل بازگشت نیست."
      )
    ) {
      deleteProfile.mutate(undefined, {
        onSuccess: () => {
          window.location.href = "/";
        },
      });
    }
  };

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-bg-surface" />;
  }

  return (
    <div className="space-y-5">
      {/* Read-only Account Info */}
      <div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
        <h2 className="mb-4 text-sm font-bold text-text-primary">اطلاعات ورود و حساب کاربری</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border-subtle bg-bg-main p-3.5">
            <span className="text-[11px] text-text-secondary">نام کاربری</span>
            <p dir="ltr" className="mt-1 text-right font-mono text-sm font-bold text-text-primary">
              {profile?.user?.username || "—"}
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-bg-main p-3.5">
            <span className="inline-flex items-center gap-1 text-[11px] text-text-secondary">
              <Mail className="h-3 w-3" />
              ایمیل
            </span>
            <p dir="ltr" className="mt-1 truncate text-right font-mono text-sm font-bold text-text-primary">
              {profile?.user?.email || "—"}
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-bg-main p-3.5">
            <span className="inline-flex items-center gap-1 text-[11px] text-text-secondary">
              <Phone className="h-3 w-3" />
              شماره موبایل
            </span>
            <p dir="ltr" className="mt-1 text-right font-mono text-sm font-bold text-text-primary">
              {profile?.user?.phone_number || "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Editable Personal Info */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-border-subtle bg-bg-surface p-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-text-primary">مشخصات فردی</h2>
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              تغییرات با موفقیت ذخیره شد
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-text-secondary">نام</label>
            <Input
              required
              placeholder="نام"
              value={firstname}
              onChange={(e) => setFirstname(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">نام خانوادگی</label>
            <Input
              required
              placeholder="نام خانوادگی"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">سن</label>
            <Input
              type="number"
              min={1}
              max={120}
              dir="ltr"
              placeholder="مثلاً 25"
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={deleteProfile.isPending}
            onClick={handleDeleteAccount}
            className="text-red-400 hover:bg-red-500/10 hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
            <span>حذف حساب کاربری</span>
          </Button>

          <Button type="submit" disabled={updateProfile.isPending}>
            {updateProfile.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>ذخیره تغییرات پروفایل</span>
          </Button>
        </div>
      </form>
    </div>
  );
}