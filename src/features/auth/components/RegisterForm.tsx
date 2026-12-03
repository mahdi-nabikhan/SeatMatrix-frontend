import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useRegister } from "../hooks/hook";

interface RegisterFormProps {
  onSuccess?: () => void;
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const register = useRegister();

  const [form, setForm] = useState({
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
        username: form.username.trim(),
        email: form.email.trim(),
        phone_number: form.phone_number.trim(),
        password: form.password,
        confirm_password: form.confirm_password,
      },
      { onSuccess }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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