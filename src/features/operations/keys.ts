export const operationKeys = {
  all: ["operations"] as const,
  branches: (schemaName?: string | null) =>
    [...operationKeys.all, "branches", schemaName ?? "current"] as const,
  branchDetail: (branchId: number | string, schemaName?: string | null) =>
    [...operationKeys.all, "branch-detail", String(branchId), schemaName ?? "current"] as const,
  branchHalls: (branchId: number | string, schemaName?: string | null) =>
    [...operationKeys.all, "branch-halls", String(branchId), schemaName ?? "current"] as const,
};