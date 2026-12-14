import { Navigate, Route, Routes } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { ManagerDashboardLayout } from "@/features/dashboard/components/ManagerDashboardLayout";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { CinemaDetailPage } from "@/pages/CinemaDetailPage";
import { BranchDetailPage } from "@/pages/BranchDetailPage";
import { HallDetailPage } from "@/pages/HallDetailPage";
import { ShowtimeDetailPage } from "@/pages/ShowtimeDetailPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { OrderDetailPage } from "@/pages/OrderDetailPage";
import { OrdersPage } from "@/pages/OrdersPage";
import { ManagerRegisterPage } from "@/pages/ManagerRegisterPage";
import { PaymentCallbackPage } from "@/pages/PaymentCallbackPage";
import { MoviesPage } from "@/pages/MoviesPage";
import { MovieDetailPage } from "@/pages/MovieDetailPage";
import { DashboardBranchesPage } from "@/pages/dashboard/DashboardBranchesPage";
import { DashboardMoviesPage } from "@/pages/dashboard/DashboardMoviesPage";
import { DashboardPromotionsPage } from "@/pages/dashboard/DashboardPromotionsPage";
import { DashboardShowtimesPage } from "@/pages/dashboard/DashboardShowtimesPage";
import { DashboardCinemaPage } from "@/pages/dashboard/DashboardCinemaPage";
import { CinemasPage } from "@/pages/CinemasPage";

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-text-primary">{title}</h1>
      <p className="mt-2 text-sm text-text-secondary">در مرحله بعد پیاده‌سازی می‌شود.</p>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/movies" element={<MoviesPage />} />
        <Route path="/movies/:movieId" element={<MovieDetailPage />} />
        <Route path="/cinemas" element={<PlaceholderPage title="لیست سینماها" />} />
        <Route path="/cinemas/:id" element={<CinemaDetailPage />} />
        <Route path="/branches/:id" element={<BranchDetailPage />} />
        <Route path="/halls/:id" element={<HallDetailPage />} />
        <Route path="/showtimes/:id" element={<ShowtimeDetailPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/orders/:orderNumber" element={<OrderDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/manager/register" element={<ManagerRegisterPage />} />
        <Route path="/payment/callback" element={<PaymentCallbackPage />} />
        <Route path="/cinemas" element={<CinemasPage />} />

        <Route path="/dashboard" element={<ManagerDashboardLayout />}>
          <Route index element={<Navigate to="branches" replace />} />
          <Route path="branches" element={<DashboardBranchesPage />} />
          <Route path="movies" element={<DashboardMoviesPage />} />
          <Route path="showtimes" element={<DashboardShowtimesPage />} />
          <Route path="promotions" element={<DashboardPromotionsPage />} />
          <Route path="cinema" element={<DashboardCinemaPage />} />
        </Route>
      </Route>
    </Routes>
  );
}