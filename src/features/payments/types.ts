export interface PaymentRequestPayload {
  order_number: string;
}

export interface PaymentRequestResponse {
  transaction_id: string;
  authority: string;
  payment_url: string;
}

export type TransactionStatus = "PENDING" | "SUCCESS" | "FAILED" | "CANCELLED" | string;

export interface PaymentTransaction {
  transaction_id: string;
  order_number: string;
  order_status: string;
  amount: number | string;
  status: TransactionStatus;
  gateway_name: string;
  authority: string;
  ref_id: string | null;
  card_pan: string | null;
  response_code: number | null;
  response_message: string | null;
  created_at: string;
}