export const orderKeys = {
  all: ["orders"] as const,
  liveSeats: (showtimeId: number | string, schemaName?: string | null) =>
    [...orderKeys.all, "live-seats", String(showtimeId), schemaName ?? "current"] as const,
  cart: (schemaName?: string | null) =>
    [...orderKeys.all, "cart", schemaName ?? "current"] as const,
  list: (schemaName?: string | null) =>
    [...orderKeys.all, "list", schemaName ?? "current"] as const,
  detail: (orderNumber: string, schemaName?: string | null) =>
    [...orderKeys.all, "detail", orderNumber, schemaName ?? "current"] as const,
};