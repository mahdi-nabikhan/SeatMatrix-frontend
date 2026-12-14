import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Film } from "lucide-react";
import { authApi } from "@/features/auth/api";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { authKeys } from "@/features/auth/keys"; 
import { orderApi } from "@/features/orders/api";
import { getGuestToken } from "@/features/orders/guestToken";
import { buildTenantUrl, isTenantDomain } from "@/lib/tenant";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const fromPath = (location.state as { from?: string } | null)?.from;

  const handleLoginSuccess = async () => {
    if (getGuestToken()) {
      try {
        await orderApi.claimGuestCart();
      } catch {
  
      }
    }

   
    if (fromPath && fromPath !== "/" && fromPath !== "/login") {
      navigate(fromPath, { replace: true });
      return;
    }

    try {
      const user = await queryClient.fetchQuery({
        queryKey: authKeys.me(),
        queryFn: authApi.checkAuth,
        staleTime: 0,
      });

      const isAdminRole = Boolean(user?.is_tenant_manager || user?.is_tenant_staff);

      if (isAdminRole) {
        if (isTenantDomain()) {
          navigate("/dashboard", { replace: true });
          return;
        }

        const tenantSchema = (user?.tenant as { schema_name?: string } | null)?.schema_name;
        if (tenantSchema && tenantSchema !== "public") {
          window.location.href = buildTenantUrl(tenantSchema, "/dashboard");
          return;
        }
      }
    } catch {
      // در صورت خطا، به صفحه اصلی هدایت می‌شود
    }

    navigate("/", { replace: true });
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