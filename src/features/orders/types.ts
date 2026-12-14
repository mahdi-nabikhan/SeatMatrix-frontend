export type LiveSeatStatus = "AVAILABLE" | "RESERVED" | "RESERVED_BY_ME" | "SOLD";

export interface LiveSeat {
  showtime_seat_id: number;
  row_label: string;
  seat_number: number;
  is_vip: boolean;
  status: LiveSeatStatus;
}

export interface LiveSeatMapResponse {
  showtime_id: number;
  base_price: string | number;
  seats: LiveSeat[];
}

export interface HoldSeatsPayload {
  showtime_id: number;
  showtime_seat_ids: number[];
}

export interface HoldSeatsResponse {
  showtime_id: number;
  seat_ids: number[];
  expires_in_seconds: number;
  estimated_total: string | number;
  guest_token?: string;
}

export interface CartData {
  showtime_id: number;
  seat_ids: number[];
}

export interface CartResponse {
  cart: CartData | null;
}

export interface CheckoutPayload {
  coupon_code?: string | null;
}

export interface TicketItem {
  id: number;
  ticket_code: string;
  price: string | number;
  row_label: string;
  seat_number: number;
  is_vip: boolean;
  created_at: string;
}

export type OrderStatus = "PENDING" | "PAID" | "CANCELLED" | "REFUNDED";

export interface Order {
  id: number;
  order_number: string;
  status: OrderStatus;
  status_display: string;
  total_amount: string | number;
  discount_amount: string | number;
  final_amount: string | number;
  created_at: string;
  tickets: TicketItem[];
}