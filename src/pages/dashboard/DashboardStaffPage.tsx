import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useAuthUser } from "@/features/auth/hooks/hook"; 
import {
  type StaffProfile,
  useDeleteStaff,
  useStaffList,
  useStaffMe,
  useUpdateStaff,
  useUpdateStaffMe,
} from "@/features/dashboard/staffApi";

const SHIFT_OPTIONS = [
  { value: "MORNING", label: "صبح (MORNING)" },
  { value: "EVENING", label: "عصر (EVENING)" },
  { value: "NIGHT", label: "شب (NIGHT)" },
];

function getShiftLabel(shift: string): string {
  return SHIFT_OPTIONS.find((item) => item.value === shift)?.label || shift || "نامشخص";
}

function ManagerStaffRow({ staff }: { staff: StaffProfile }) {
  const [shift, setShift] = useState(staff.shift);
  const [isActive, setIsActive] = useState(staff.is_active);
  const updateStaff = useUpdateStaff();
  const deleteStaff = useDeleteStaff();

  useEffect(() => {
    setShift(staff.shift);
    setIsActive(staff.is_active);
  }, [staff.shift, staff.is_active]);

  const hasChanges = shift !== staff.shift || isActive !== staff.is_active;

  const handleSave = () => {
    updateStaff.mutate(
      { id: staff.id, payload: { shift, is_active: isActive } },
      {
        onSuccess: () => toast.success(`اطلاعات ${staff.username} ذخیره شد.`),
        onError: () => toast.error("خطا در بروزرسانی اطلاعات ادمین."),
      }
    );
  };

  const handleDelete = () => {
    if (!window.confirm(`آیا از حذف ادمین «${staff.username}» مطمئن هستید؟`)) return;
    deleteStaff.mutate(staff.id, {
      onSuccess: () => toast.success("ادمین با موفقیت حذف شد."),
      onError: () => toast.error("خطا در حذف ادمین."),
    });
  };

  const shiftOptions = SHIFT_OPTIONS.some((o) => o.value === shift)
    ? SHIFT_OPTIONS
    : [...SHIFT_OPTIONS, { value: shift, label: shift }];

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border-subtle bg-bg-surface p-4 sm:flex-row sm:items-center">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-extrabold text-text-primary">{staff.username}</span>
          {staff.is_active ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              فعال
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-bold text-red-400">
              <XCircle className="h-3 w-3" />
              غیرفعال
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1">
            <Mail className="h-3.5 w-3.5" />
            <span dir="ltr">{staff.email}</span>
          </span>
          {staff.phone_number && (
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5" />
              <span dir="ltr">{staff.phone_number}</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <select
          value={shift}
          onChange={(e) => setShift(e.target.value)}
          aria-label="شیفت کاری"
          className="rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-xs font-bold text-text-primary focus:border-primary focus:outline-none"
        >
          {shiftOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-subtle bg-bg-main px-3 py-2 text-xs font-bold text-text-primary">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-3.5 w-3.5 accent-primary"
          />
          <span>فعال</span>
        </label>

        <Button
          size="sm"
          onClick={handleSave}
          disabled={!hasChanges || updateStaff.isPending}
        >
          <Save className="h-3.5 w-3.5" />
          <span>ذخیره</span>
        </Button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteStaff.isPending}
          title="حذف ادمین"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-bg-main text-text-secondary transition-colors hover:border-red-500/50 hover:text-red-400 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function StaffSelfProfileView() {
  const { data: me, isLoading, isError } = useStaffMe(true);
  const updateMe = useUpdateStaffMe();
  const [shift, setShift] = useState("");

  useEffect(() => {
    if (me?.shift) setShift(me.shift);
  }, [me?.shift]);

  if (isLoading) {
    return <div className="h-48 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface" />;
  }

  if (isError || !me) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">
        خطا در دریافت اطلاعات پروفایل ادمین شعبه.
      </div>
    );
  }

  const shiftOptions = SHIFT_OPTIONS.some((o) => o.value === shift)
    ? SHIFT_OPTIONS
    : shift
      ? [...SHIFT_OPTIONS, { value: shift, label: shift }]
      : SHIFT_OPTIONS;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMe.mutate(
      { shift },
      {
        onSuccess: () => toast.success("شیفت کاری شما با موفقیت بروزرسانی شد."),
        onError: () => toast.error("خطا در بروزرسانی پروفایل."),
      }
    );
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <UserCog className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-extrabold text-text-primary">پروفایل ادمین شعبه</h2>
        </div>
        <p className="mt-1 text-xs text-text-secondary">
          مشاهده اطلاعات حساب کاربری و مدیریت شیفت کاری شما.
        </p>
      </div>

      <div className="rounded-2xl border border-border-subtle bg-bg-surface p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border-subtle bg-bg-main p-3">
            <span className="text-[11px] text-text-secondary">نام کاربری</span>
            <p className="mt-1 text-sm font-bold text-text-primary">{me.username}</p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-bg-main p-3">
            <span className="text-[11px] text-text-secondary">وضعیت حساب</span>
            <p className="mt-1 text-sm font-bold text-emerald-400">
              {me.is_active ? "فعال" : "غیرفعال"}
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-bg-main p-3">
            <span className="text-[11px] text-text-secondary">ایمیل</span>
            <p dir="ltr" className="mt-1 text-right text-sm font-bold text-text-primary">
              {me.email}
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-bg-main p-3">
            <span className="text-[11px] text-text-secondary">شماره تماس</span>
            <p dir="ltr" className="mt-1 text-right text-sm font-bold text-text-primary">
              {me.phone_number || "—"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="flex flex-wrap items-end gap-3 border-t border-border-subtle pt-4">
          <div className="min-w-[200px] flex-1">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-text-secondary">
              <Clock className="h-3.5 w-3.5 text-primary" />
              <span>شیفت کاری فعلی ({getShiftLabel(me.shift)})</span>
            </label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-bg-main px-3 py-2.5 text-sm text-text-primary focus:border-primary focus:outline-none"
            >
              {shiftOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <Button type="submit" disabled={shift === me.shift || updateMe.isPending}>
            <Save className="h-4 w-4" />
            <span>ذخیره شیفت</span>
          </Button>
        </form>
      </div>
    </div>
  );
}

export function DashboardStaffPage() {
  const { data: user } = useAuthUser();
  const isManager = Boolean(user?.is_tenant_manager);
  const { data: staffList = [], isLoading, isError } = useStaffList(isManager);

  if (!isManager) {
    return <StaffSelfProfileView />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-extrabold text-text-primary">مدیریت ادمین‌های مجموعه</h2>
            {!isLoading && (
              <span className="rounded-full bg-bg-surface px-2.5 py-0.5 text-xs text-text-secondary tabular-nums">
                {staffList.length}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-text-secondary">
            ویرایش شیفت کاری، فعال/غیرفعال‌سازی یا حذف ادمین‌های شعبه‌ها. برای تعریف ادمین جدید روی هر شعبه به تب شعبه‌ها بروید.
          </p>
        </div>

        <Link to="/dashboard/branches">
          <Button size="sm" variant="ghost">
            <Users className="h-4 w-4" />
            <span>افزودن ادمین در شعبه‌ها</span>
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-20 animate-pulse rounded-2xl border border-border-subtle bg-bg-surface"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">
          خطا در دریافت لیست ادمین‌ها.
        </div>
      ) : staffList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-bg-surface/60 px-6 py-12 text-center">
          <Users className="mx-auto mb-3 h-9 w-9 text-text-secondary/50" />
          <p className="text-sm font-bold text-text-primary">هنوز هیچ ادمینی ثبت نشده است</p>
          <p className="mt-1 text-xs text-text-secondary">
            از تب «شعبه‌ها» می‌توانید برای هر شعبه ادمین جدید تعریف کنید.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {staffList.map((staff) => (
            <ManagerStaffRow key={staff.id} staff={staff} />
          ))}
        </div>
      )}
    </div>
  );
}