import { apiClient } from "@/lib/apiClient";

// پیشوند مسیر اپلیکیشن customer و لیست سفارش‌ها را در صورت نیاز با urls.py اصلی تطبیق بده
const CUSTOMER_BASE = "/profiles/customer";
const ORDERS_LIST_PATH = "/orders/";

export interface CustomerUserInfo {
  id?: number;
  email?: string;
  username?: string;
  phone_number?: string;
}

export interface CustomerProfile {
  id: number;
  firstname: string;
  last_name: string;
  age: number | null;
  user: CustomerUserInfo;
}

export interface UpdateCustomerProfilePayload {
  firstname?: string;
  last_name?: string;
  age?: number | null;
}

export interface CustomerTicket {
  id: number;
  ticket_code: string;
  price: string | number;
  row_label: string;
  seat_number: number;
  is_vip: boolean;
  created_at: string;
}

export interface CustomerOrder {
  id: number;
  order_number: string;
  status: string;
  status_display: string;
  total_amount: string | number;
  discount_amount: string | number;
  final_amount: string | number;
  created_at: string;
  tickets: CustomerTicket[];
}

function extractList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (
    data &&
    typeof data === "object" &&
    "results" in data &&
    Array.isArray((data as { results: unknown }).results)
  ) {
    return (data as { results: T[] }).results;
  }
  return [];
}

export const customerApi = {
  getProfile: async (): Promise<CustomerProfile> => {
    const { data } = await apiClient.get(`${CUSTOMER_BASE}/profile/`);
    return data as CustomerProfile;
  },

  updateProfile: async (payload: UpdateCustomerProfilePayload): Promise<CustomerProfile> => {
    const { data } = await apiClient.patch(`${CUSTOMER_BASE}/profile/edit/`, payload);
    return data as CustomerProfile;
  },

  deleteProfile: async (): Promise<void> => {
    await apiClient.delete(`${CUSTOMER_BASE}/profile/delete/`);
  },

  listOrders: async (): Promise<CustomerOrder[]> => {
    const { data } = await apiClient.get(ORDERS_LIST_PATH);
    return extractList<CustomerOrder>(data);
  },

  requestPayment: async (orderNumber: string): Promise<{ payment_url?: string; url?: string }> => {
    const { data } = await apiClient.post("/payments/request/", {
      order_number: orderNumber,
    });
    return data as { payment_url?: string; url?: string };
  },
};