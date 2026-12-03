import { useState, type FormEvent } from "react";
import { KeyRound, Mail, Smartphone, User } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  useEmailLogin,
  useRequestOtp,
  useUsernameLogin,
  useVerifyOtp} from '../hooks/hook'
type LoginMethod = "email" | "username" | "otp";

interface LoginFormProps {
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [method, setMethod] = useState<LoginMethod>("email");

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const emailLogin = useEmailLogin();
  const usernameLogin = useUsernameLogin();
  const requestOtp = useRequestOtp();
  const verifyOtp = useVerifyOtp();

  const handleEmailSubmit = (e: FormEvent) => {
    e.preventDefault();
    emailLogin.mutate({ email: email.trim(), password }, { onSuccess });
  };

  const handleUsernameSubmit = (e: FormEvent) => {
    e.preventDefault();
    usernameLogin.mutate({ username: username.trim(), password }, { onSuccess });
  };

  const handleOtpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      requestOtp.mutate(
        { phone_number: phoneNumber.trim() },
        { onSuccess: () => setOtpSent(true) }
      );
      return;
    }

    verifyOtp.mutate(
      { phone_number: phoneNumber.trim(), code: otpCode.trim() },
      { onSuccess }
    );
  };

  const tabs: { id: LoginMethod; label: string; icon: typeof Mail }[] = [
    { id: "email", label: "ایمیل", icon: Mail },
    { id: "username", label: "نام کاربری", icon: User },
    { id: "otp", label: "کد پیامکی", icon: Smartphone },
  ];

  return (
    <div>
      {/* Method Tabs */}
      <div className="mb-6 grid grid-cols-3 gap-1 rounded-xl border border-border-subtle bg-bg-main p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setMethod(id);
              setOtpSent(false);
            }}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer",
              method === id
                ? "bg-bg-elevated text-text-primary shadow-sm"
                : "text-text-secondary hover:text-text-primary"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Email Form */}
      {method === "email" && (
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <Input
            id="email"
            type="email"
            dir="ltr"
            label="ایمیل"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            id="email-password"
            type="password"
            dir="ltr"
            label="رمز عبور"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" disabled={emailLogin.isPending}>
            {emailLogin.isPending ? "در حال ورود..." : "ورود با ایمیل"}
          </Button>
        </form>
      )}

      {/* Username Form */}
      {method === "username" && (
        <form onSubmit={handleUsernameSubmit} className="space-y-4">
          <Input
            id="username"
            type="text"
            dir="ltr"
            label="نام کاربری"
            placeholder="mahdi_dev"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <Input
            id="username-password"
            type="password"
            dir="ltr"
            label="رمز عبور"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" disabled={usernameLogin.isPending}>
            {usernameLogin.isPending ? "در حال ورود..." : "ورود با نام کاربری"}
          </Button>
        </form>
      )}

      {/* OTP Form */}
      {method === "otp" && (
        <form onSubmit={handleOtpSubmit} className="space-y-4">
          <Input
            id="otp-phone"
            type="tel"
            dir="ltr"
            label="شماره موبایل (فرمت بین‌المللی)"
            placeholder="+989123456789"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            disabled={otpSent}
            required
          />

          {otpSent && (
            <Input
              id="otp-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              dir="ltr"
              label="کد تایید ۶ رقمی"
              placeholder="123456"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              required
            />
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={requestOtp.isPending || verifyOtp.isPending}
          >
            <KeyRound className="h-4 w-4" />
            <span>
              {!otpSent
                ? requestOtp.isPending
                  ? "در حال ارسال کد..."
                  : "ارسال کد تایید"
                : verifyOtp.isPending
                  ? "در حال بررسی..."
                  : "تایید و ورود"}
            </span>
          </Button>

          {otpSent && (
            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setOtpCode("");
              }}
              className="w-full text-center text-xs text-text-secondary hover:text-primary cursor-pointer"
            >
              تغییر شماره موبایل
            </button>
          )}
        </form>
      )}
    </div>
  );
}