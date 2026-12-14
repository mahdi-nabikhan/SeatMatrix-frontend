import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Building2, UserPlus } from "lucide-react";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { CinemaRegisterForm } from "@/features/cinemas/components/CinemaRegisterForm";

type RegisterTab = "customer" | "manager";

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab: RegisterTab =
    searchParams.get("role") === "manager" ? "manager" : "customer";

  const setTab = (tab: RegisterTab) => {
    if (tab === "manager") {
      setSearchParams({ role: "manager" });
    } else {
      setSearchParams({});
    }
  };

  return (
    <AuthCard
      icon={
        activeTab === "manager" ? (
          <Building2 className="h-5 w-5" />
        ) : (
          <UserPlus className="h-5 w-5" />
        )
      }
      title={activeTab === "manager" ? "ثبت‌نام مدیر و ساخت سینما" : "ساخت حساب کاربری"}
      subtitle={
        activeTab === "manager"
          ? "حساب مدیریتی و سینمای اختصاصی خودت رو هم‌زمان بساز"
          : "برای رزرو سریع‌تر و مشاهده بلیت‌ها ثبت‌نام کن"
      }
      footer={
        <>
          قبلاً ثبت‌نام کردی؟{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            وارد شو
          </Link>
        </>
      }
    >
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-border-subtle bg-bg-main p-1">
        <button
          type="button"
          onClick={() => setTab("customer")}
          className={`rounded-lg py-2 text-xs font-bold transition-colors ${
            activeTab === "customer"
              ? "bg-primary text-white"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          ثبت‌نام مشتری
        </button>
        <button
          type="button"
          onClick={() => setTab("manager")}
          className={`rounded-lg py-2 text-xs font-bold transition-colors ${
            activeTab === "manager"
              ? "bg-primary text-white"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          ثبت‌نام مدیر سینما
        </button>
      </div>

      {activeTab === "customer" ? (
        <RegisterForm onSuccess={() => navigate("/login")} />
      ) : (
        <CinemaRegisterForm
          onSuccess={(cinema) => {
            window.location.href = `http://${cinema.schema_name}.lvh.me:3000/login`;
          }}
        />
      )}
    </AuthCard>
  );
}