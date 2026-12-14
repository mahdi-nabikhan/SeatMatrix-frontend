export const promotionKeys = {
  all: ["promotions"] as const,
  coupons: (page = 1) => [...promotionKeys.all, "coupons", page] as const,
  couponDetail: (id: number | string) => [...promotionKeys.all, "coupons", "detail", String(id)] as const,
  rules: (page = 1) => [...promotionKeys.all, "rules", page] as const,
  ruleDetail: (id: number | string) => [...promotionKeys.all, "rules", "detail", String(id)] as const,
};