import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  customerApi,
  type UpdateCustomerProfilePayload,
} from "@/features/customer/customerApi";

export const customerKeys = {
  profile: ["customer", "profile"] as const,
  orders: ["customer", "orders"] as const,
};

export function useCustomerProfile() {
  return useQuery({
    queryKey: customerKeys.profile,
    queryFn: customerApi.getProfile,
  });
}

export function useUpdateCustomerProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateCustomerProfilePayload) => customerApi.updateProfile(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(customerKeys.profile, updated);
    },
  });
}

export function useDeleteCustomerProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: customerApi.deleteProfile,
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useCustomerOrders() {
  return useQuery({
    queryKey: customerKeys.orders,
    queryFn: customerApi.listOrders,
  });
}

export function useRetryOrderPayment() {
  return useMutation({
    mutationFn: (orderNumber: string) => customerApi.requestPayment(orderNumber),
    onSuccess: (res) => {
      const redirectUrl = res.payment_url ?? res.url;
      if (redirectUrl) {
        window.location.href = redirectUrl;
      }
    },
  });
}