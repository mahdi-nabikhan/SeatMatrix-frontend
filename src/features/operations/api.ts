import { apiClient } from "@/lib/apiClient";
import { getTenantApiBaseUrl } from "@/lib/tenant";
import type {
  CinemaBranchDetail,
  CinemaBranchListItem,
  HallItem,
  PaginatedResponse,
} from "./types";

function normalizePaginated<T>(data: unknown): PaginatedResponse<T> {
  if (
    data &&
    typeof data === "object" &&
    "results" in data &&
    Array.isArray((data as PaginatedResponse<T>).results)
  ) {
    return data as PaginatedResponse<T>;
  }
  if (Array.isArray(data)) {
    return { count: data.length, next: null, previous: null, results: data as T[] };
  }
  return { count: 0, next: null, previous: null, results: [] };
}

export const operationApi = {
  listBranches: async (
    schemaName?: string | null,
    page = 1
  ): Promise<PaginatedResponse<CinemaBranchListItem>> => {
    const { data } = await apiClient.get("/operations/branches/", {
      baseURL: getTenantApiBaseUrl(schemaName),
      params: { page },
    });
    return normalizePaginated<CinemaBranchListItem>(data);
  },

  getBranchDetail: async (
    branchId: number | string,
    schemaName?: string | null
  ): Promise<CinemaBranchDetail> => {
    const { data } = await apiClient.get(`/operations/branches/${branchId}/`, {
      baseURL: getTenantApiBaseUrl(schemaName),
    });
    return data as CinemaBranchDetail;
  },

  listBranchHalls: async (
    branchId: number | string,
    schemaName?: string | null,
    page = 1
  ): Promise<PaginatedResponse<HallItem>> => {
    const { data } = await apiClient.get(`/operations/branches/${branchId}/halls/`, {
      baseURL: getTenantApiBaseUrl(schemaName),
      params: { page },
    });
    return normalizePaginated<HallItem>(data);
  },
};