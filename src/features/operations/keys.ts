export const operationKeys = {
  all: ["operations"] as const,
  branches: (schemaName?: string | null, page = 1) =>
    [...operationKeys.all, "branches", schemaName ?? "current", page] as const,
  branchDetail: (id: number | string, schemaName?: string | null) =>
    [...operationKeys.all, "branch-detail", String(id), schemaName ?? "current"] as const,
  branchHalls: (branchId: number | string, schemaName?: string | null, page = 1) =>
    [...operationKeys.all, "branch-halls", String(branchId), schemaName ?? "current", page] as const,
  hallDetail: (id: number | string, schemaName?: string | null) =>
    [...operationKeys.all, "hall-detail", String(id), schemaName ?? "current"] as const,
  hallShowtimes: (hallId: number | string, schemaName?: string | null, page = 1) =>
    [...operationKeys.all, "hall-showtimes", String(hallId), schemaName ?? "current", page] as const,
  showtimeDetail: (id: number | string, schemaName?: string | null) =>
    [...operationKeys.all, "showtime-detail", String(id), schemaName ?? "current"] as const,
};