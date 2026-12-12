import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/errors";
import { promotionApi } from "./api";
import { promotionKeys } from "./keys";
import type { CouponPayload, DiscountRulePayload, PromoPreviewPayload } from "./types";

export function usePromoPreview() {
  return useMutation({
    mutationFn: (payload: PromoPreviewPayload = {}) =>
      promotionApi.previewCartPromotion(payload),
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "کد تخفیف نامعتبر است یا قابل اعمال نیست."));
    },
  });
}

export function useCoupons(page = 1) {
  return useQuery({
    queryKey: promotionKeys.coupons(page),
    queryFn: () => promotionApi.listCoupons(page),
    placeholderData: keepPreviousData,
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CouponPayload) => promotionApi.createCoupon(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.all });
      toast.success("کد تخفیف با موفقیت ایجاد شد.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ایجاد کد تخفیف.")),
  });
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<CouponPayload> }) =>
      promotionApi.updateCoupon(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.all });
      toast.success("کد تخفیف بروزرسانی شد.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در بروزرسانی کد تخفیف.")),
  });
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => promotionApi.deleteCoupon(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.all });
      toast.success("کد تخفیف حذف شد.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در حذف کد تخفیف.")),
  });
}

export function useDiscountRules(page = 1) {
  return useQuery({
    queryKey: promotionKeys.rules(page),
    queryFn: () => promotionApi.listRules(page),
    placeholderData: keepPreviousData,
  });
}

export function useCreateDiscountRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: DiscountRulePayload) => promotionApi.createRule(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.all });
      toast.success("قانون تخفیف با موفقیت ایجاد شد.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ایجاد قانون تخفیف.")),
  });
}

export function useUpdateDiscountRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<DiscountRulePayload> }) =>
      promotionApi.updateRule(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.all });
      toast.success("قانون تخفیف بروزرسانی شد.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در بروزرسانی قانون تخفیف.")),
  });
}

export function useDeleteDiscountRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => promotionApi.deleteRule(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promotionKeys.all });
      toast.success("قانون تخفیف حذف شد.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در حذف قانون تخفیف.")),
  });
}