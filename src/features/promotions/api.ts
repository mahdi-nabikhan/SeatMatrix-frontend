import { apiClient } from "@/lib/apiClient";
import { normalizePaginated, type PaginatedResponse } from "@/lib/pagination";
import type {
  Coupon,
  CouponPayload,
  DiscountRule,
  DiscountRulePayload,
  PromoPreviewPayload,
  PromoPreviewResponse,
} from "./types";

export const promotionApi = {
  previewCartPromotion: async (
    payload: PromoPreviewPayload = {}
  ): Promise<PromoPreviewResponse> => {
    const { data } = await apiClient.post("/promotions/preview/", payload);
    return data as PromoPreviewResponse;
  },

  // --- Coupons (Manager) ---
  listCoupons: async (page = 1): Promise<PaginatedResponse<Coupon>> => {
    const { data } = await apiClient.get("/promotions/coupons/", { params: { page } });
    return normalizePaginated<Coupon>(data);
  },

  createCoupon: async (payload: CouponPayload): Promise<Coupon> => {
    const { data } = await apiClient.post("/promotions/coupons/", payload);
    return data as Coupon;
  },

  updateCoupon: async (id: number, payload: Partial<CouponPayload>): Promise<Coupon> => {
    const { data } = await apiClient.patch(`/promotions/coupons/${id}/`, payload);
    return data as Coupon;
  },

  deleteCoupon: async (id: number): Promise<void> => {
    await apiClient.delete(`/promotions/coupons/${id}/`);
  },

  // --- Discount Rules (Manager) ---
  listRules: async (page = 1): Promise<PaginatedResponse<DiscountRule>> => {
    const { data } = await apiClient.get("/promotions/rules/", { params: { page } });
    return normalizePaginated<DiscountRule>(data);
  },

  createRule: async (payload: DiscountRulePayload): Promise<DiscountRule> => {
    const { data } = await apiClient.post("/promotions/rules/", payload);
    return data as DiscountRule;
  },

  updateRule: async (id: number, payload: Partial<DiscountRulePayload>): Promise<DiscountRule> => {
    const { data } = await apiClient.patch(`/promotions/rules/${id}/`, payload);
    return data as DiscountRule;
  },

  deleteRule: async (id: number): Promise<void> => {
    await apiClient.delete(`/promotions/rules/${id}/`);
  },
};