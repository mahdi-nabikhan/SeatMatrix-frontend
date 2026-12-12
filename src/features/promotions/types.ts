export interface PromoPreviewPayload {
  coupon_code?: string | null;
}

export interface PromoPreviewResponse {
  total_amount: number | string;
  discount_amount: number | string;
  final_amount: number | string;
  applied_type: "COUPON" | "DISCOUNT_RULE" | string | null;
  applied_name: string | null;
}

export interface Coupon {
  id: number;
  code: string;
  discount_percentage: number;
  max_discount_amount: number | string | null;
  capacity: number;
  used_count: number;
  valid_from: string | null;
  valid_to: string | null;
  is_active: boolean;
}

export interface CouponPayload {
  code: string;
  discount_percentage: number;
  max_discount_amount?: number | string | null;
  capacity?: number;
  valid_from?: string | null;
  valid_to?: string | null;
  is_active?: boolean;
}

export interface DiscountRule {
  id: number;
  name: string;
  discount_percentage: number;
  day_of_week: number | null;
  day_of_week_display: string | null;
  is_active: boolean;
}

export interface DiscountRulePayload {
  name: string;
  discount_percentage: number;
  day_of_week?: number | null;
  is_active?: boolean;
}