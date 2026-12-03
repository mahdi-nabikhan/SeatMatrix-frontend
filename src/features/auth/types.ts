export interface AuthUser {
  email: string;
  username: string;
  phone_number?: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  phone_number: string;
  password: string;
  confirm_password: string;
}

export interface EmailLoginPayload {
  email: string;
  password: string;
}

export interface UsernameLoginPayload {
  username: string;
  password: string;
}

export interface RequestOtpPayload {
  phone_number: string;
}

export interface VerifyOtpPayload {
  phone_number: string;
  code: string;
}