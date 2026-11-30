import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Film, LogIn, Menu, Moon, Search, Sun, Ticket, X } from "lucide-react";
import { getTenantSubdomain } from "@/lib/tenant";
import { cn } from "@/lib/cn";
import { useTheme } from "@/hooks/useTheme";
import { Button } from "@/components/ui/Button";

const navItems = [
  { label: "خانه", to: "/" },
  { label: "فیلم‌ها", to: "/movies" },
  { label: "سینماها", to: "/cinemas" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const tenant = getTenantSubdomain();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle/80 bg-bg-main/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <Link to="/" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/25 transition-transform group-hover:scale-105">
              <Film className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-text-primary">
              Seat<span className="text-primary">Matrix</span>
            </span>
          </Link>

          {tenant && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-medium text-accent">
              <Ticket className="h-3.5 w-3.5" />
              {tenant}
            </span>
          )}
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-bg-elevated text-text-primary"
                    : "text-text-secondary hover:bg-bg-surface hover:text-text-primary"
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            to="/movies"
            aria-label="جستجو"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-bg-surface text-text-secondary transition-colors hover:border-primary/50 hover:text-text-primary"
          >
            <Search className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="تغییر تم"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-bg-surface text-text-secondary transition-colors hover:border-primary/50 hover:text-text-primary cursor-pointer"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link to="/login" className="hidden sm:block">
            <Button size="sm">
              <LogIn className="h-4 w-4" />
              <span>ورود / ثبت‌نام</span>
            </Button>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-bg-surface text-text-secondary md:hidden cursor-pointer"
            aria-label="منو"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-border-subtle bg-bg-surface px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "rounded-xl px-3.5 py-2.5 text-sm font-medium",
                    isActive
                      ? "bg-bg-elevated text-text-primary"
                      : "text-text-secondary hover:bg-bg-main"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link to="/login" onClick={() => setMobileOpen(false)} className="mt-2">
              <Button className="w-full">
                <LogIn className="h-4 w-4" />
                <span>ورود / ثبت‌نام</span>
              </Button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}