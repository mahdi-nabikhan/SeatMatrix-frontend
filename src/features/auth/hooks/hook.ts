import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/errors";
import { authApi } from "../api";
import { authKeys } from "../keys"; 

export function useAuth() {
  const query = useQuery({
    queryKey: authKeys.me(),
    queryFn: authApi.checkAuth,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  return {
    user: query.data ?? null,
    isAuthenticated: Boolean(query.data),
    isLoading: query.isLoading,
  };
}

export function useEmailLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.loginWithEmail,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
      toast.success("با موفقیت وارد شدید.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "ایمیل یا رمز عبور اشتباه است.")),
  });
}

export function useUsernameLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.loginWithUsername,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
      toast.success("با موفقیت وارد شدید.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "نام کاربری یا رمز عبور اشتباه است.")),
  });
}

export function useRequestOtp() {
  return useMutation({
    mutationFn: authApi.requestOtp,
    onSuccess: () => toast.success("کد تایید ۶ رقمی ارسال شد."),
    onError: (err) => toast.error(getApiErrorMessage(err, "ارسال کد تایید ناموفق بود.")),
  });
}

export function useVerifyOtp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.verifyOtp,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.me() });
      toast.success("ورود با کد تایید با موفقیت انجام شد.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "کد تایید نامعتبر یا منقضی شده است.")),
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: () => toast.success("ثبت‌نام انجام شد! حالا می‌تونی وارد بشی."),
    onError: (err) => toast.error(getApiErrorMessage(err, "ثبت‌نام ناموفق بود.")),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      queryClient.setQueryData(authKeys.me(), null);
      toast.success("از حساب کاربری خارج شدید.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خروج از حساب ناموفق بود.")),
  });
}