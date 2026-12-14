import { apiClient } from "@/lib/apiClient";
import { getTenantApiBaseUrl } from "@/lib/tenant";
import { clearGuestToken, getGuestToken, setGuestToken } from "./guestToken";
import type {
  CartResponse,
  CheckoutPayload,
  HoldSeatsPayload,
  HoldSeatsResponse,
  LiveSeatMapResponse,
  Order,
} from "./types";

function guestHeaders(): Record<string, string> {
  const token = getGuestToken();
  return token ? { "X-Guest-Token": token } : {};
}

export const orderApi = {
  getLiveSeats: async (
    showtimeId: number | string,
    schemaName?: string | null
  ): Promise<LiveSeatMapResponse> => {
    const { data } = await apiClient.get(`/orders/showtimes/${showtimeId}/seats/`, {
      baseURL: getTenantApiBaseUrl(schemaName),
      headers: guestHeaders(),
    });
    return data as LiveSeatMapResponse;
  },

  getCart: async (schemaName?: string | null): Promise<CartResponse> => {
    const { data } = await apiClient.get("/orders/cart/", {
      baseURL: getTenantApiBaseUrl(schemaName),
      headers: guestHeaders(),
    });
    return data as CartResponse;
  },

  holdSeats: async (
    payload: HoldSeatsPayload,
    schemaName?: string | null
  ): Promise<HoldSeatsResponse> => {
    const { data } = await apiClient.post("/orders/cart/", payload, {
      baseURL: getTenantApiBaseUrl(schemaName),
      headers: guestHeaders(),
    });
    const res = data as HoldSeatsResponse;
    if (res.guest_token) {
      setGuestToken(res.guest_token);
    }
    return res;
  },

  releaseCart: async (schemaName?: string | null): Promise<void> => {
    await apiClient.delete("/orders/cart/", {
      baseURL: getTenantApiBaseUrl(schemaName),
      headers: guestHeaders(),
    });
  },

  claimGuestCart: async (schemaName?: string | null): Promise<{ detail: string; cart: unknown }> => {
    const { data } = await apiClient.post(
      "/orders/cart/claim/",
      {},
      {
        baseURL: getTenantApiBaseUrl(schemaName),
        headers: guestHeaders(),
      }
    );
    clearGuestToken();
    return data;
  },

  checkout: async (
    payload: CheckoutPayload = {},
    schemaName?: string | null
  ): Promise<Order> => {
    const { data } = await apiClient.post("/orders/checkout/", payload, {
      baseURL: getTenantApiBaseUrl(schemaName),
      headers: guestHeaders(),
    });
    return data as Order;
  },

  listOrders: async (schemaName?: string | null): Promise<Order[]> => {
    const { data } = await apiClient.get("/orders/", {
      baseURL: getTenantApiBaseUrl(schemaName),
    });
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  getOrderDetail: async (
    orderNumber: string,
    schemaName?: string | null
  ): Promise<Order> => {
    const { data } = await apiClient.get(`/orders/${orderNumber}/`, {
      baseURL: getTenantApiBaseUrl(schemaName),
    });
    return data as Order;
  },
};