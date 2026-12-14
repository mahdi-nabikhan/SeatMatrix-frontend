import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api";
import type {
  CustomerRegisterPayload,
  EmailLoginPayload,
  ManagerRegisterPayload,
  RequestOtpPayload,
  UsernameLoginPayload,
  VerifyOtpPayload,
} from "../types";

export const authKeys = {
  me: ["auth", "me"] as const,
};

export function useAuthUser() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: authApi.checkAuth,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useRegisterCustomer() {
  return useMutation({
    mutationFn: (payload: CustomerRegisterPayload) => authApi.registerCustomer(payload),
  });
}

export function useRegisterManager() {
  return useMutation({
    mutationFn: (payload: ManagerRegisterPayload) => authApi.registerManager(payload),
  });
}

export function useEmailLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EmailLoginPayload) => authApi.loginWithEmail(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.me }),
  });
}

export function useUsernameLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UsernameLoginPayload) => authApi.loginWithUsername(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.me }),
  });
}

export function useRequestOtp() {
  return useMutation({
    mutationFn: (payload: RequestOtpPayload) => authApi.requestOtp(payload),
  });
}

export function useVerifyOtp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: VerifyOtpPayload) => authApi.verifyOtp(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.me }),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      queryClient.setQueryData(authKeys.me, null);
      queryClient.invalidateQueries({ queryKey: authKeys.me });
    },
  });
}