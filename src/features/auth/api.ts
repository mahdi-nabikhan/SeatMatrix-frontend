import { apiClient } from "@/lib/apiClient";
import type {
  AuthUser,
  EmailLoginPayload,
  RegisterPayload,
  RequestOtpPayload,
  UsernameLoginPayload,
  VerifyOtpPayload,
} from "./types";

export const authApi = {
  checkAuth: async (): Promise<AuthUser | null> => {
    const { data } = await apiClient.get("/accounts/check/auth");
    if (!data) return null;
    if (data.user) return data.user as AuthUser;
    if (data.email || data.username) return data as AuthUser;
    return null;
  },

  register: async (payload: RegisterPayload) => {
    const { data } = await apiClient.post("/accounts/register/user", payload);
    return data;
  },

  loginWithEmail: async (payload: EmailLoginPayload) => {
    const { data } = await apiClient.post("/accounts/login/email", payload);
    return data;
  },

  loginWithUsername: async (payload: UsernameLoginPayload) => {
    const { data } = await apiClient.post("/accounts/login/username/", payload);
    return data;
  },

  requestOtp: async (payload: RequestOtpPayload) => {
    const { data } = await apiClient.post("/accounts/login/otp/request/", payload);
    return data;
  },

  verifyOtp: async (payload: VerifyOtpPayload) => {
    const { data } = await apiClient.post("/accounts/login/otp/verify/", payload);
    return data;
  },

  logout: async () => {
    const { data } = await apiClient.post("/accounts/logout/");
    return data;
  },
};