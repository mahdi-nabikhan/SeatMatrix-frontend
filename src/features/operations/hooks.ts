import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { operationApi } from "./api";
import { operationKeys } from "./keys";

export function useBranches(schemaName?: string | null, page = 1, enabled = true) {
  return useQuery({
    queryKey: operationKeys.branches(schemaName, page),
    queryFn: () => operationApi.listBranches(schemaName, page),
    enabled: Boolean(enabled),
    staleTime: 1000 * 60 * 2,
    placeholderData: keepPreviousData,
  });
}

export function useBranchDetail(branchId?: string, schemaName?: string | null) {
  return useQuery({
    queryKey: operationKeys.branchDetail(branchId ?? "", schemaName),
    queryFn: () => operationApi.getBranchDetail(branchId!, schemaName),
    enabled: Boolean(branchId),
  });
}

export function useBranchHalls(branchId?: string, schemaName?: string | null, page = 1) {
  return useQuery({
    queryKey: operationKeys.branchHalls(branchId ?? "", schemaName, page),
    queryFn: () => operationApi.listBranchHalls(branchId!, schemaName, page),
    enabled: Boolean(branchId),
    placeholderData: keepPreviousData,
  });
}