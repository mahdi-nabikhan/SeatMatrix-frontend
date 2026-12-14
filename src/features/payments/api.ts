import axios from "axios";
import { apiClient } from "@/lib/apiClient";
import type {
  PaymentRequestPayload,
  PaymentRequestResponse,
  PaymentTransaction,
} from "./types";

export const paymentApi = {
  requestPayment: async (payload: PaymentRequestPayload): Promise<PaymentRequestResponse> => {
    const { data } = await apiClient.post("/payments/request/", payload);
    return data as PaymentRequestResponse;
  },

  verifyPayment: async (authority: string, status: string): Promise<PaymentTransaction> => {
    try {
      const { data } = await apiClient.get("/payments/verify/", {
        params: { Authority: authority, Status: status },
      });
      return data as PaymentTransaction;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.transaction_id) {
        return err.response.data as PaymentTransaction;
      }
      throw err;
    }
  },
};