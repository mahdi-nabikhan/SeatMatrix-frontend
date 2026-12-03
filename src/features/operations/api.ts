import { apiClient } from "@/lib/apiClient";
import { getTenantApiBaseUrl } from "@/lib/tenant";
import type { CinemaBranchDetail, CinemaBranchListItem, HallItem } from "./types";

function extractList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (
    data &&
    typeof data === "object" &&
    "results" in data &&
    Array.isArray((data as { results: unknown }).results)
  ) {
    return (data as { results: T[] }).results;
  }
  return [];
}

export const operationApi = {
  listBranches: async (schemaName?: string | null): Promise<CinemaBranchListItem[]> => {
    const { data } = await apiClient.get("/operations/branches/", {
      baseURL: getTenantApiBaseUrl(schemaName),
    });
    return extractList<CinemaBranchListItem>(data);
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
    schemaName?: string | null
  ): Promise<HallItem[]> => {
    const { data } = await apiClient.get(`/operations/branches/${branchId}/halls/`, {
      baseURL: getTenantApiBaseUrl(schemaName),
    });
    return extractList<HallItem>(data);
  },
};