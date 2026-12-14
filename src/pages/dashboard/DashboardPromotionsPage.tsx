import { useState, type FormEvent } from "react";
import axios from "axios";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Percent,
  Plus,
  Power,
  ShieldAlert,
  Tag,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  useCoupons,
  useCreateCoupon,
  useCreateDiscountRule,
  useDeleteCoupon,
  useDeleteDiscountRule,
  useDiscountRules,
  useUpdateCoupon,
  useUpdateDiscountRule,
} from "@/features/promotions/hooks";

const WEEKDAYS = [
  { value: "", label: "همه روزهای هفته" },
  { value: "5", label: "شنبه" },
  { value: "6", label: "یکشنبه" },
  { value: "0", label: "دوشنبه" },
  { value: "1", label: "سه‌شنبه" },
  { value: "2", label: "چهارشنبه" },
  { value: "3", label: "پنج‌شنبه" },
  { value: "4", label: "جمعه" },
];

export function DashboardPromotionsPage() {
  const [activeTab, setActiveTab] = useState<"coupons" | "rules">("coupons");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 rounded-2xl border border-border-subtle bg-bg-surface p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("coupons")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-colors ${
            activeTab === "coupons"
              ? "bg-primary/15 text-primary"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          <Tag className="h-4 w-4" />
          <span>کدهای تخفیف (کوپن)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("rules")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-colors ${
            activeTab === "rules"
              ? "bg-primary/15 text-primary"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          <CalendarDays className="h-4 w-4" />
          <span>قوانین تخفیف خودکار</span>
        </button>
      </div>

      {activeTab === "coupons" ? <CouponsManager /> : <DiscountRulesManager />}
    </div>
  );
}

function ForbiddenBanner() {
  return (
    <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
      <ShieldAlert className="mx-auto mb-2 h-8 w-8 text-red-400" />
      <p className="text-sm font-bold text-red-400">شما دسترسی مدیریت این سینما را ندارید.</p>
      <p className="mt-1 text-xs text-text-secondary">
        فقط مدیر مالک این ساب‌دامین می‌تواند تخفیف‌ها را مشاهده و مدیریت کند.
      </p>
    </div>
  );
}

function CouponsManager() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error } = useCoupons(page);
  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();

  const [code, setCode] = useState("");
  const [percentage, setPercentage] = useState("20");
  const [maxAmount, setMaxAmount] = useState("");
  const [capacity, setCapacity] = useState("100");
  const [validFrom, setValidFrom] = useState("");
  const [validTo, setValidTo] = useState("");

  if (isError && axios.isAxiosError(error) && error.response?.status === 403) {
    return <ForbiddenBanner />;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    createCoupon.mutate(
      {
        code: code.trim().toUpperCase(),
        discount_percentage: Number(percentage),
        max_discount_amount: maxAmount ? Number(maxAmount) : null,
        capacity: Number(capacity) || 100,
        valid_from: validFrom ? new Date(validFrom).toISOString() : null,
        valid_to: validTo ? new Date(validTo).toISOString() : null,
        is_active: true,
      },
      {
        onSuccess: () => {
          setCode("");
          setPercentage("20");
          setMaxAmount("");
          setCapacity("100");
          setValidFrom("");
          setValidTo("");
        },
      }
    );
  };

  const coupons = data?.results ?? [];

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border-subtle bg-bg-surface p-5"
      >
        <div className="mb-4 flex items-center gap-2">
          <Plus className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold text-text-primary">ایجاد کد تخفیف جدید</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-text-secondary">کد تخفیف *</label>
            <Input
              required
              dir="ltr"
              placeholder="YALDA30"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">درصد تخفیف (۱ تا ۱۰۰) *</label>
            <Input
              required
              type="number"
              min={1}
              max={100}
              value={percentage}
              onChange={(e) => setPercentage(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">سقف مبلغ تخفیف (تومان)</label>
            <Input
              type="number"
              min={1}
              placeholder="اختیاری"
              value={maxAmount}
              onChange={(e) => setMaxAmount(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">ظرفیت استفاده</label>
            <Input
              type="number"
              min={1}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">شروع اعتبار (اختیاری)</label>
            <Input
              type="datetime-local"
              dir="ltr"
              value={validFrom}
              onChange={(e) => setValidFrom(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">پایان اعتبار (اختیاری)</label>
            <Input
              type="datetime-local"
              dir="ltr"
              value={validTo}
              onChange={(e) => setValidTo(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button type="submit" disabled={createCoupon.isPending}>
            {createCoupon.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>ثبت کد تخفیف</span>
          </Button>
        </div>
      </form>

      <div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
        <h2 className="mb-4 text-sm font-bold text-text-primary">
          لیست کدهای تخفیف ({data?.count ?? 0})
        </h2>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-16 animate-pulse rounded-xl bg-bg-main" />
            ))}
          </div>
        ) : coupons.length === 0 ? (
          <p className="py-8 text-center text-xs text-text-secondary">
            هنوز کد تخفیفی ثبت نشده است.
          </p>
        ) : (
          <div className="space-y-3">
            {coupons.map((coupon) => (
              <div
                key={coupon.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg-main p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span dir="ltr" className="font-mono text-sm font-extrabold text-text-primary">
                      {coupon.code}
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded-md bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary tabular-nums">
                      <Percent className="h-3 w-3" />
                      {coupon.discount_percentage}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        coupon.is_active
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-zinc-500/20 text-text-secondary"
                      }`}
                    >
                      {coupon.is_active ? "فعال" : "غیرفعال"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary tabular-nums">
                    <span>
                      مصرف‌شده: {coupon.used_count} از {coupon.capacity}
                    </span>
                    {coupon.max_discount_amount && (
                      <span>
                        سقف: {Number(coupon.max_discount_amount).toLocaleString("fa-IR")} تومان
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={updateCoupon.isPending}
                    onClick={() =>
                      updateCoupon.mutate({
                        id: coupon.id,
                        payload: { is_active: !coupon.is_active },
                      })
                    }
                  >
                    <Power className="h-3.5 w-3.5" />
                    <span>{coupon.is_active ? "غیرفعال‌سازی" : "فعال‌سازی"}</span>
                  </Button>

                  <button
                    type="button"
                    disabled={deleteCoupon.isPending}
                    onClick={() => deleteCoupon.mutate(coupon.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle text-text-secondary hover:border-red-500/40 hover:text-red-400"
                    title="حذف"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {(data?.previous || data?.next) && (
          <div className="mt-5 flex items-center justify-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              disabled={!data.previous}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronRight className="h-4 w-4" />
              <span>قبلی</span>
            </Button>
            <span className="text-xs font-bold text-text-secondary tabular-nums">صفحه {page}</span>
            <Button
              variant="ghost"
              size="sm"
              disabled={!data.next}
              onClick={() => setPage((p) => p + 1)}
            >
              <span>بعدی</span>
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function DiscountRulesManager() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error } = useDiscountRules(page);
  const createRule = useCreateDiscountRule();
  const updateRule = useUpdateDiscountRule();
  const deleteRule = useDeleteDiscountRule();

  const [name, setName] = useState("");
  const [percentage, setPercentage] = useState("50");
  const [dayOfWeek, setDayOfWeek] = useState("1");

  if (isError && axios.isAxiosError(error) && error.response?.status === 403) {
    return <ForbiddenBanner />;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    createRule.mutate(
      {
        name: name.trim(),
        discount_percentage: Number(percentage),
        day_of_week: dayOfWeek === "" ? null : Number(dayOfWeek),
        is_active: true,
      },
      {
        onSuccess: () => {
          setName("");
          setPercentage("50");
          setDayOfWeek("1");
        },
      }
    );
  };

  const rules = data?.results ?? [];

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border-subtle bg-bg-surface p-5"
      >
        <div className="mb-4 flex items-center gap-2">
          <Plus className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold text-text-primary">ایجاد قانون تخفیف خودکار</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-text-secondary">عنوان قانون *</label>
            <Input
              required
              placeholder="مثلاً: سه‌شنبه‌های نیم‌بها"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">درصد تخفیف *</label>
            <Input
              required
              type="number"
              min={1}
              max={100}
              value={percentage}
              onChange={(e) => setPercentage(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">روز هفته</label>
            <select
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none"
            >
              {WEEKDAYS.map((w) => (
                <option key={w.value} value={w.value}>
                  {w.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button type="submit" disabled={createRule.isPending}>
            {createRule.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>ثبت قانون</span>
          </Button>
        </div>
      </form>

      <div className="rounded-2xl border border-border-subtle bg-bg-surface p-5">
        <h2 className="mb-4 text-sm font-bold text-text-primary">
          لیست قوانین تخفیف ({data?.count ?? 0})
        </h2>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-16 animate-pulse rounded-xl bg-bg-main" />
            ))}
          </div>
        ) : rules.length === 0 ? (
          <p className="py-8 text-center text-xs text-text-secondary">
            هنوز قانون تخفیفی ثبت نشده است.
          </p>
        ) : (
          <div className="space-y-3">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg-main p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-text-primary">{rule.name}</span>
                    <span className="inline-flex items-center gap-0.5 rounded-md bg-primary/15 px-2 py-0.5 text-xs font-bold text-primary tabular-nums">
                      <Percent className="h-3 w-3" />
                      {rule.discount_percentage}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        rule.is_active
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-zinc-500/20 text-text-secondary"
                      }`}
                    >
                      {rule.is_active ? "فعال" : "غیرفعال"}
                    </span>
                  </div>

                  <p className="text-xs text-text-secondary">
                    زمان اعمال: {rule.day_of_week_display ?? "همه روزهای هفته"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={updateRule.isPending}
                    onClick={() =>
                      updateRule.mutate({
                        id: rule.id,
                        payload: { is_active: !rule.is_active },
                      })
                    }
                  >
                    <Power className="h-3.5 w-3.5" />
                    <span>{rule.is_active ? "غیرفعال‌سازی" : "فعال‌سازی"}</span>
                  </Button>

                  <button
                    type="button"
                    disabled={deleteRule.isPending}
                    onClick={() => deleteRule.mutate(rule.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle text-text-secondary hover:border-red-500/40 hover:text-red-400"
                    title="حذف"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {(data?.previous || data?.next) && (
          <div className="mt-5 flex items-center justify-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              disabled={!data.previous}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronRight className="h-4 w-4" />
              <span>قبلی</span>
            </Button>
            <span className="text-xs font-bold text-text-secondary tabular-nums">صفحه {page}</span>
            <Button
              variant="ghost"
              size="sm"
              disabled={!data.next}
              onClick={() => setPage((p) => p + 1)}
            >
              <span>بعدی</span>
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}