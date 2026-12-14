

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

export interface RegisterUserFields {
  username: string;
  email: string;
  phone_number: string;
  password: string;
  confirm_password: string;
}

export interface CustomerRegisterPayload {
  firstname: string;
  last_name: string;
  age?: string;
  user: RegisterUserFields;
}

export interface ManagerRegisterPayload {
  bank_iban?: string;
  user: RegisterUserFields;
}


export interface TenantInfo {
  id: number;
  name: string;
  schema_name: string;
}

export interface AuthUser {
  id?: number;
  username?: string;
  email?: string;
  phone_number?: string;
  role?: "superuser" | "manager" | "staff" | "customer";
  is_tenant_manager?: boolean;
  is_tenant_staff?: boolean;
  managed_branch_ids?: number[];
  tenant?: TenantInfo | null;
}