import { Link, useNavigate } from "react-router-dom";
import { Film } from "lucide-react";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { LoginForm } from "@/features/auth/components/LoginForm";

export function LoginPage() {
  const navigate = useNavigate();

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
      <LoginForm onSuccess={() => navigate("/")} />
    </AuthCard>
  );
}