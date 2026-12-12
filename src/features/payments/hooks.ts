import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/errors";
import { paymentApi } from "./api";

export function useRequestPayment() {
  return useMutation({
    mutationFn: (orderNumber: string) =>
      paymentApi.requestPayment({ order_number: orderNumber }),
    onSuccess: (data) => {
      window.location.href = data.payment_url;
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "خطا در اتصال به درگاه پرداخت."));
    },
  });
}

export function useVerifyPayment(authority: string | null, gatewayStatus: string | null) {
  return useQuery({
    queryKey: ["payments", "verify", authority, gatewayStatus],
    queryFn: () => paymentApi.verifyPayment(authority!, gatewayStatus ?? ""),
    enabled: Boolean(authority),
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}