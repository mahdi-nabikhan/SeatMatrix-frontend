import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useRegisterCinema } from "../hooks";
import type { CinemaDetail } from "../types";

interface CinemaRegisterFormProps {
  onSuccess?: (data: CinemaDetail) => void;
}

export function CinemaRegisterForm({ onSuccess }: CinemaRegisterFormProps) {
  const registerCinema = useRegisterCinema();

  const [form, setForm] = useState({
    name: "",
    schema_name: "",
    description: "",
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

    const cleanSchema = form.schema_name.trim().toLowerCase();
    if (!/^[a-z][a-z0-9_]*$/.test(cleanSchema) || cleanSchema === "public") {
      setLocalError(
        "زیردامنه باید با حروف انگلیسی کوچک شروع شود و فقط شامل حروف، عدد و _ باشد (و public نباشد)."
      );
      return;
    }

    if (form.phone_number.trim().length < 12) {
      setLocalError("شماره موبایل باید حداقل ۱۲ کاراکتر باشد (مثلاً +989123456789).");
      return;
    }

    if (form.password !== form.confirm_password) {
      setLocalError("رمز عبور و تکرار آن یکسان نیستند.");
      return;
    }

    registerCinema.mutate(
      {
        name: form.name.trim(),
        schema_name: cleanSchema,
        description: form.description.trim() || undefined,
        manager: {
          bank_iban: form.bank_iban.trim() || undefined,
          user: {
            username: form.username.trim(),
            email: form.email.trim(),
            phone_number: form.phone_number.trim(),
            password: form.password,
            confirm_password: form.confirm_password,
          },
        },
      },
      { onSuccess }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-3 border-b border-border-subtle pb-4">
        <p className="text-xs font-bold text-primary">اطلاعات سینما</p>
        <Input
          id="cinema-name"
          type="text"
          label="نام سینما"
          placeholder="سینما آزادی"
          value={form.name}
          onChange={handleChange("name")}
          required
        />
        <Input
          id="cinema-schema"
          type="text"
          dir="ltr"
          label="زیردامنه اختصاصی (انگلیسی)"
          placeholder="azadi"
          value={form.schema_name}
          onChange={handleChange("schema_name")}
          required
        />
        <Input
          id="cinema-desc"
          type="text"
          label="توضیحات (اختیاری)"
          placeholder="مجموعه سینمایی با ۵ سالن مدرن"
          value={form.description}
          onChange={handleChange("description")}
        />
      </div>

      <div className="space-y-3">
        <p className="text-xs font-bold text-primary">اطلاعات مدیر سینما</p>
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
      </div>

      {localError && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {localError}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={registerCinema.isPending}>
        {registerCinema.isPending ? "در حال ثبت سینما..." : "ثبت سینما و ساخت حساب مدیر"}
      </Button>
    </form>
  );
}