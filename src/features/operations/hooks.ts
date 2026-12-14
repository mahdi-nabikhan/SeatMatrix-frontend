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
    queryFn: () => operationApi.branchDetail(branchId!, schemaName),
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

export function useHallDetail(hallId?: string, schemaName?: string | null) {
  return useQuery({
    queryKey: operationKeys.hallDetail(hallId ?? "", schemaName),
    queryFn: () => operationApi.hallDetail(hallId!, schemaName),
    enabled: Boolean(hallId),
  });
}

export function useHallShowtimes(hallId?: string, schemaName?: string | null, page = 1) {
  return useQuery({
    queryKey: operationKeys.hallShowtimes(hallId ?? "", schemaName, page),
    queryFn: () => operationApi.listHallShowtimes(hallId!, schemaName, page),
    enabled: Boolean(hallId),
    placeholderData: keepPreviousData,
  });
}

export function useShowtimeDetail(showtimeId?: string, schemaName?: string | null) {
  return useQuery({
    queryKey: operationKeys.showtimeDetail(showtimeId ?? "", schemaName),
    queryFn: () => operationApi.showtimeDetail(showtimeId!, schemaName),
    enabled: Boolean(showtimeId),
  });
}