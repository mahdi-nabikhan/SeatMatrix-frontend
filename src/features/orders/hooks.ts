import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderApi } from "./api";
import { orderKeys } from "./keys";
import type { CheckoutPayload, HoldSeatsPayload } from "./types";

export function useLiveSeatMap(showtimeId?: string | number, schemaName?: string | null) {
  return useQuery({
    queryKey: orderKeys.liveSeats(showtimeId ?? "", schemaName),
    queryFn: () => orderApi.getLiveSeats(showtimeId!, schemaName),
    enabled: Boolean(showtimeId),
    refetchInterval: 1000 * 15, // هر ۱۵ ثانیه وضعیت لحظه‌ای صندلی‌ها آپدیت می‌شه
  });
}

export function useCart(schemaName?: string | null) {
  return useQuery({
    queryKey: orderKeys.cart(schemaName),
    queryFn: () => orderApi.getCart(schemaName),
  });
}

export function useHoldSeats(schemaName?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: HoldSeatsPayload) => orderApi.holdSeats(payload, schemaName),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: orderKeys.liveSeats(variables.showtime_id, schemaName),
      });
      queryClient.invalidateQueries({
        queryKey: orderKeys.cart(schemaName),
      });
    },
  });
}

export function useReleaseCart(schemaName?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => orderApi.releaseCart(schemaName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

export function useClaimGuestCart(schemaName?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => orderApi.claimGuestCart(schemaName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

export function useCheckout(schemaName?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CheckoutPayload = {}) => orderApi.checkout(payload, schemaName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

export function useOrders(schemaName?: string | null) {
  return useQuery({
    queryKey: orderKeys.list(schemaName),
    queryFn: () => orderApi.listOrders(schemaName),
  });
}

export function useOrderDetail(orderNumber?: string, schemaName?: string | null) {
  return useQuery({
    queryKey: orderKeys.detail(orderNumber ?? "", schemaName),
    queryFn: () => orderApi.getOrderDetail(orderNumber!, schemaName),
    enabled: Boolean(orderNumber),
  });
}