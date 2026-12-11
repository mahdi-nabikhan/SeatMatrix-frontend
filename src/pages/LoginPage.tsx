import { Link, useLocation, useNavigate } from "react-router-dom";
import { Film } from "lucide-react";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { orderApi } from "@/features/orders/api";
import { getGuestToken } from "@/features/orders/guestToken";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || "/";

  const handleLoginSuccess = async () => {
    if (getGuestToken()) {
      try {
        await orderApi.claimGuestCart();
      } catch {
        // اگر سبد مهمان منقضی شده بود، جلوی ورود کاربر را نمی‌گیرد
      }
    }

    navigate(redirectTo, { replace: true });
  };

  return (
    <AuthCard
      icon={<Film className="h-5 w-5" />}
      title="ورود به SeatMatrix"
      subtitle="روش ورود دلخواهت رو انتخاب کن"
      footer={
        <>
          حساب کاربری نداری؟{" "}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            ثبت‌نام کن
          </Link>
        </>
      }
    >
      <LoginForm onSuccess={handleLoginSuccess} />
    </AuthCard>
  );
}