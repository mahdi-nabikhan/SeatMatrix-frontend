import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-bg-main text-text-primary">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-border-subtle/70 bg-bg-surface/40 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-text-secondary sm:flex-row sm:px-6 lg:px-8">
          <p>SeatMatrix — سامانه هوشمند رزرو بلیت و مدیریت سینما</p>
          <p className="tabular-nums">© 2026 SeatMatrix</p>
        </div>
      </footer>
    </div>
  );
}