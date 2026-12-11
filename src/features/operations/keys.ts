export const operationKeys = {
  all: ["operations"] as const,
  branches: (schemaName?: string | null, page = 1) =>
    [...operationKeys.all, "branches", schemaName ?? "current", page] as const,
  branchDetail: (branchId: number | string, schemaName?: string | null) =>
    [...operationKeys.all, "branch-detail", String(branchId), schemaName ?? "current"] as const,
  branchHalls: (branchId: number | string, schemaName?: string | null, page = 1) =>
    [...operationKeys.all, "branch-halls", String(branchId), schemaName ?? "current", page] as const,
};