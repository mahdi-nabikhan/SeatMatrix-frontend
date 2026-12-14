import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useRegisterCustomer } from "../hooks/hook";

interface RegisterFormProps {
  onSuccess?: () => void;
}

function extractError(err: any): string {
  const data = err?.response?.data;
  if (!data) return "خطا در ثبت‌نام. لطفاً دوباره تلاش کنید.";
  if (typeof data.detail === "string") return data.detail;
  if (data.user && typeof data.user === "object") {
    const firstUserErr = Object.values(data.user).flat()[0];
    if (firstUserErr) return String(firstUserErr);
  }
  const firstErr = Object.values(data).flat()[0];
  return firstErr ? String(firstErr) : "لطفاً اطلاعات واردشده را بررسی کنید.";
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const register = useRegisterCustomer();

  const [form, setForm] = useState({
    firstname: "",
    last_name: "",
    age: "",
    username: "",
    email: "",
    phone_number: "",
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
        firstname: form.firstname.trim(),
        last_name: form.last_name.trim(),
        age: form.age.trim() || undefined,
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
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          id="reg-firstname"
          type="text"
          label="نام"
          placeholder="مهدی"
          value={form.firstname}
          onChange={handleChange("firstname")}
          required
        />
        <Input
          id="reg-lastname"
          type="text"
          label="نام خانوادگی"
          placeholder="رضایی"
          value={form.last_name}
          onChange={handleChange("last_name")}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          id="reg-username"
          type="text"
          dir="ltr"
          label="نام کاربری"
          placeholder="mahdi_dev"
          value={form.username}
          onChange={handleChange("username")}
          required
        />
        <Input
          id="reg-age"
          type="number"
          dir="ltr"
          label="سن (اختیاری)"
          placeholder="25"
          value={form.age}
          onChange={handleChange("age")}
        />
      </div>

      <Input
        id="reg-email"
        type="email"
        dir="ltr"
        label="ایمیل"
        placeholder="name@example.com"
        value={form.email}
        onChange={handleChange("email")}
        required
      />
      <Input
        id="reg-phone"
        type="tel"
        dir="ltr"
        label="شماره موبایل (حداقل ۱۲ رقم با کد کشور)"
        placeholder="+989123456789"
        value={form.phone_number}
        onChange={handleChange("phone_number")}
        required
      />
      <Input
        id="reg-password"
        type="password"
        dir="ltr"
        label="رمز عبور"
        placeholder="••••••••"
        value={form.password}
        onChange={handleChange("password")}
        required
      />
      <Input
        id="reg-confirm"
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
        {register.isPending ? "در حال ثبت‌نام..." : "ثبت‌نام"}
      </Button>
    </form>
  );
}