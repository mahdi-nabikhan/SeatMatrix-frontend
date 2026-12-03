import { useState, type ChangeEvent, type FormEvent } from "react";
import { Building2, UserCog } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useRegisterCinema } from "../hooks";

interface CinemaRegisterFormProps {
  onSuccess?: () => void;
}

export function CinemaRegisterForm({ onSuccess }: CinemaRegisterFormProps) {
  const registerCinema = useRegisterCinema();

  const [form, setForm] = useState({
    // اطلاعات سینما
    name: "",
    schema_name: "",
    description: "",
    // اطلاعات مدیر
    bank_iban: "",
    username: "",
    email: "",
    phone_number: "",
    password: "",
    confirm_password: "",
  });

  const [localError, setLocalError] = useState<string | null>(null);

  const handleChange =
    (field: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      setLocalError(null);
    };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const cleanSchema = form.schema_name.trim().toLowerCase();
    if (!/^[a-z][a-z0-9_]{2,30}$/.test(cleanSchema)) {
      setLocalError(
        "شناسه اسکیما باید با حرف انگلیسی کوچک شروع شود و فقط شامل حروف کوچک، عدد یا _ باشد (حداقل ۳ کاراکتر)."
      );
      return;
    }

    if (form.phone_number.trim().length < 12) {
      setLocalError("شماره موبایل مدیر باید حداقل ۱۲ کاراکتر باشد (مثلاً +989123456789).");
      return;
    }

    if (form.password !== form.confirm_password) {
      setLocalError("رمز عبور و تکرار آن یکسان نیستند.");
      return;
    }

    if (form.bank_iban.trim() && form.bank_iban.trim().length > 24) {
      setLocalError("شماره شبا نباید بیشتر از ۲۴ کاراکتر باشد (بدون IR).");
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
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* بخش ۱: اطلاعات سینما */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
          <Building2 className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold text-text-primary">مشخصات سینما</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="cinema-name"
            type="text"
            label="نام سینما"
            placeholder="پردیس سینمایی کوروش"
            value={form.name}
            onChange={handleChange("name")}
            required
          />
          <Input
            id="cinema-schema"
            type="text"
            dir="ltr"
            label="شناسه یکتا (Schema Name)"
            placeholder="kourosh_cinema"
            value={form.schema_name}
            onChange={handleChange("schema_name")}
            required
          />
        </div>

        <div>
          <label
            htmlFor="cinema-description"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            توضیحات سینما (اختیاری)
          </label>
          <textarea
            id="cinema-description"
            rows={3}
            placeholder="آدرس، امکانات سالن‌ها، پارکینگ و..."
            value={form.description}
            onChange={handleChange("description")}
            className="w-full rounded-xl border border-border-subtle bg-bg-main px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/60 focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {/* بخش ۲: اطلاعات مدیر سینما */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
          <UserCog className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-bold text-text-primary">مشخصات مدیر سینما</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="manager-username"
            type="text"
            dir="ltr"
            label="نام کاربری مدیر"
            placeholder="kourosh_admin"
            value={form.username}
            onChange={handleChange("username")}
            required
          />
          <Input
            id="manager-email"
            type="email"
            dir="ltr"
            label="ایمیل مدیر"
            placeholder="manager@cinema.ir"
            value={form.email}
            onChange={handleChange("email")}
            required
          />
          <Input
            id="manager-phone"
            type="tel"
            dir="ltr"
            label="شماره موبایل مدیر (حداقل ۱۲ رقم)"
            placeholder="+989123456789"
            value={form.phone_number}
            onChange={handleChange("phone_number")}
            required
          />
          <Input
            id="manager-iban"
            type="text"
            dir="ltr"
            maxLength={24}
            label="شماره شبا بدون IR (اختیاری - ۲۴ رقم)"
            placeholder="062960000000100324200001"
            value={form.bank_iban}
            onChange={handleChange("bank_iban")}
          />
          <Input
            id="manager-password"
            type="password"
            dir="ltr"
            label="رمز عبور"
            placeholder="••••••••"
            value={form.password}
            onChange={handleChange("password")}
            required
          />
          <Input
            id="manager-confirm-password"
            type="password"
            dir="ltr"
            label="تکرار رمز عبور"
            placeholder="••••••••"
            value={form.confirm_password}
            onChange={handleChange("confirm_password")}
            required
          />
        </div>
      </div>

      {localError && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400">
          {localError}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={registerCinema.isPending}>
        {registerCinema.isPending ? "در حال ساخت سینما و اسکیما..." : "ثبت سینما و ایجاد حساب مدیر"}
      </Button>
    </form>
  );
}