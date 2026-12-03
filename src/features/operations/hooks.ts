import { useQuery } from "@tanstack/react-query";
import { operationApi } from "./api";
import { operationKeys } from "./keys";

export function useBranches(schemaName?: string | null, enabled = true) {
  return useQuery({
    queryKey: operationKeys.branches(schemaName),
    queryFn: () => operationApi.listBranches(schemaName),
    enabled,
    staleTime: 1000 * 60 * 2,
  });
}

export function useBranchDetail(branchId?: string, schemaName?: string | null) {
  return useQuery({
    queryKey: operationKeys.branchDetail(branchId ?? "", schemaName),
    queryFn: () => operationApi.getBranchDetail(branchId!, schemaName),
    enabled: Boolean(branchId),
  });
}

export function useBranchHalls(branchId?: string, schemaName?: string | null) {
  return useQuery({
    queryKey: operationKeys.branchHalls(branchId ?? "", schemaName),
    queryFn: () => operationApi.listBranchHalls(branchId!, schemaName),
    enabled: Boolean(branchId),
  });
}