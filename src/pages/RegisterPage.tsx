import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export function RegisterPage() {
  const navigate = useNavigate();

  return (
    <AuthCard
      icon={<UserPlus className="h-5 w-5" />}
      title="ساخت حساب کاربری"
      subtitle="برای رزرو سریع‌تر و مشاهده بلیت‌ها ثبت‌نام کن"
      footer={
        <>
          قبلاً ثبت‌نام کردی؟{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            وارد شو
          </Link>
        </>
      }
    >
      <RegisterForm onSuccess={() => navigate("/login")} />
    </AuthCard>
  );
}