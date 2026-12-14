import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useRegisterManager } from "../hooks/hook";

interface ManagerRegisterFormProps {
  onSuccess?: () => void;
}

function extractError(err: any): string {
  const data = err?.response?.data;
  if (!data) return "خطا در ثبت‌نام مدیر سینما. لطفاً دوباره تلاش کنید.";
  if (typeof data.detail === "string") return data.detail;
  if (data.user && typeof data.user === "object") {
    const firstUserErr = Object.values(data.user).flat()[0];
    if (firstUserErr) return String(firstUserErr);
  }
  const firstErr = Object.values(data).flat()[0];
  return firstErr ? String(firstErr) : "لطفاً اطلاعات واردشده را بررسی کنید.";
}

export function ManagerRegisterForm({ onSuccess }: ManagerRegisterFormProps) {
  const register = useRegisterManager();

  const [form, setForm] = useState({
    username: "",
    email: "",
    phone_number: "",
    bank_iban: "",
    password: "",
    confirm_password: "",
  });
  const [localError, setLocalError] = useState<string | null>(null);

  const handleChange =
    (field: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      setLocalError(null);
    };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (form.phone_number.trim().length < 12) {
      setLocalError("شماره موبایل باید حداقل ۱۲ کاراکتر باشد (مثلاً +989123456789).");
      return;
    }

    if (form.password !== form.confirm_password) {
      setLocalError("رمز عبور و تکرار آن یکسان نیستند.");
      return;
    }

    register.mutate(
      {
        bank_iban: form.bank_iban.trim() || undefined,
        user: {
          username: form.username.trim(),
          email: form.email.trim(),
          phone_number: form.phone_number.trim(),
          password: form.password,
          confirm_password: form.confirm_password,
        },
      },
      {
        onSuccess,
        onError: (err) => setLocalError(extractError(err)),
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="mgr-username"
        type="text"
        dir="ltr"
        label="نام کاربری"
        placeholder="cinema_manager"
        value={form.username}
        onChange={handleChange("username")}
        required
      />
      <Input
        id="mgr-email"
        type="email"
        dir="ltr"
        label="ایمیل"
        placeholder="manager@cinema.ir"
        value={form.email}
        onChange={handleChange("email")}
        required
      />
      <Input
        id="mgr-phone"
        type="tel"
        dir="ltr"
        label="شماره موبایل (حداقل ۱۲ رقم با کد کشور)"
        placeholder="+989123456789"
        value={form.phone_number}
        onChange={handleChange("phone_number")}
        required
      />
      <Input
        id="mgr-iban"
        type="text"
        dir="ltr"
        maxLength={24}
        label="شماره شبا (اختیاری - ۲۴ رقم بدون IR)"
        placeholder="062960000000100324200001"
        value={form.bank_iban}
        onChange={handleChange("bank_iban")}
      />
      <Input
        id="mgr-password"
        type="password"
        dir="ltr"
        label="رمز عبور"
        placeholder="••••••••"
        value={form.password}
        onChange={handleChange("password")}
        required
      />
      <Input
        id="mgr-confirm"
        type="password"
        dir="ltr"
        label="تکرار رمز عبور"
        placeholder="••••••••"
        value={form.confirm_password}
        onChange={handleChange("confirm_password")}
        required
      />

      {localError && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {localError}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={register.isPending}>
        {register.isPending ? "در حال ثبت‌نام..." : "ثبت‌نام مدیر سینما"}
      </Button>
    </form>
  );
}