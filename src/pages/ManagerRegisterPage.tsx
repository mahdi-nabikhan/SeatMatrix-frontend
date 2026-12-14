import { Link, useNavigate } from "react-router-dom";
import { Building2 } from "lucide-react";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { ManagerRegisterForm } from "@/features/auth/components/ManagerRegisterForm";

export function ManagerRegisterPage() {
  const navigate = useNavigate();

  return (
    <AuthCard
      icon={<Building2 className="h-5 w-5" />}
      title="ثبت‌نام مدیر سینما"
      subtitle="حساب مدیریتی بساز و سینمای خودت رو راه‌اندازی کن"
      footer={
        <div className="space-y-2">
          <div>
            حساب کاربری داری؟{" "}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              وارد شو
            </Link>
          </div>
          <div>
            خریدار بلیط هستی؟{" "}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              ثبت‌نام مشتری
            </Link>
          </div>
        </div>
      }
    >
      <ManagerRegisterForm onSuccess={() => navigate("/login")} />
    </AuthCard>
  );
}