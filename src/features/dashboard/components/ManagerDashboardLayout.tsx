import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import {
  Building2,
  CalendarClock,
  Film,
  LayoutDashboard,
  Loader2,
  Percent,
  Settings,
  ShieldAlert,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuthUser } from "@/features/auth/hooks/hook";
import { getTenantSubdomain, isTenantDomain } from "@/lib/tenant";

interface NavItem {
  to: string;
  label: string;
  staffLabel?: string;
  icon: typeof Building2;
  managerOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard/branches", label: "شعبه‌ها و سالن‌ها", icon: Building2 },
  { to: "/dashboard/movies", label: "مدیریت فیلم‌ها", icon: Film },
  { to: "/dashboard/showtimes", label: "مدیریت سانس‌ها", icon: CalendarClock },
  { to: "/dashboard/staff", label: "ادمین‌ها", staffLabel: "پروفایل من", icon: Users },
  { to: "/dashboard/promotions", label: "تخفیف‌ها و کوپن‌ها", icon: Percent, managerOnly: true },
  { to: "/dashboard/cinema", label: "تنظیمات سینما", icon: Settings, managerOnly: true },
];

export function ManagerDashboardLayout() {
  const location = useLocation();
  const isTenant = isTenantDomain();
  const subdomain = getTenantSubdomain();
  const { data: user, isLoading } = useAuthUser();

  if (!isTenant || !subdomain) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-border-subtle bg-bg-surface p-8">
          <ShieldAlert className="mx-auto mb-3 h-12 w-12 text-amber-400" />
          <h1 className="text-lg font-extrabold text-text-primary">
            پنل مدیریت فقط روی ساب‌دامین سینما فعال است
          </h1>
          <p className="mt-2 text-xs leading-6 text-text-secondary">
            ابتدا از صفحه اصلی وارد ساب‌دامین اختصاصی سینمای خود شوید و سپس داشبورد را باز کنید.
          </p>
          <Link to="/" className="mt-6 block">
            <Button className="w-full">بازگشت به لیست سینماها</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const isManager = Boolean(user.is_tenant_manager);
  const isStaff = Boolean(user.is_tenant_staff);

  if (!isManager && !isStaff) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-red-500/30 bg-bg-surface p-8">
          <ShieldAlert className="mx-auto mb-3 h-12 w-12 text-red-400" />
          <h1 className="text-lg font-extrabold text-text-primary">دسترسی غیرمجاز</h1>
          <p className="mt-2 text-xs leading-6 text-text-secondary">
            فقط مدیر سینما یا ادمین شعبه‌های{" "}
            <span dir="ltr" className="font-mono font-bold text-primary">
              {subdomain}
            </span>{" "}
            مجاز به ورود به پنل مدیریت هستند.
          </p>
          <Link to="/" className="mt-6 block">
            <Button className="w-full">بازگشت به صفحه اصلی</Button>
          </Link>
        </div>
      </div>
    );
  }

  const visibleNavItems = NAV_ITEMS.filter((item) => !item.managerOnly || isManager);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <LayoutDashboard className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-text-primary">
                {user.tenant?.name ? `پنل مدیریت ${user.tenant.name}` : "پنل مدیریت سینما"}
              </h1>
              <span
                className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold ${
                  isManager
                    ? "bg-primary/15 text-primary"
                    : "bg-amber-500/15 text-amber-400"
                }`}
              >
                {isManager ? "مدیر کل سینما" : "ادمین شعبه"}
              </span>
            </div>
            <p className="text-xs text-text-secondary">
              فضای اختصاصی{" "}
              <span dir="ltr" className="font-mono font-bold text-primary">
                {subdomain}
              </span>
            </p>
          </div>
        </div>

        <Link to="/">
          <Button variant="ghost" size="sm">
            مشاهده صفحه عمومی سینما
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="flex flex-row gap-2 overflow-x-auto rounded-2xl border border-border-subtle bg-bg-surface p-2 lg:flex-col">
            {visibleNavItems.map(({ to, label, staffLabel, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors ${
                    isActive
                      ? "bg-primary text-white"
                      : "text-text-secondary hover:bg-bg-main hover:text-text-primary"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{isManager ? label : (staffLabel ?? label)}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="lg:col-span-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}