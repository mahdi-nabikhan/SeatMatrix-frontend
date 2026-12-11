import { apiClient } from "@/lib/apiClient";
import { normalizePaginated, type PaginatedResponse } from "@/lib/pagination";
import { getTenantApiBaseUrl } from "@/lib/tenant";
import type {
  CinemaBranchDetail,
  CinemaBranchListItem,
  HallDetail,
  HallItem,
  ShowtimeListItem,
  ShowtimeSeat,
  ShowtimeDetail,
} from "./types";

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

  branchDetail: async (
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

  hallDetail: async (
    hallId: number | string,
    schemaName?: string | null
  ): Promise<HallDetail> => {
    const { data } = await apiClient.get(`/operations/halls/${hallId}/`, {
      baseURL: getTenantApiBaseUrl(schemaName),
    });
    return data as HallDetail;
  },

  listHallShowtimes: async (
    hallId: number | string,
    schemaName?: string | null,
    page = 1
  ): Promise<PaginatedResponse<ShowtimeListItem>> => {
    const { data } = await apiClient.get("/operations/showtimes/", {
      baseURL: getTenantApiBaseUrl(schemaName),
      params: { hall: hallId, page },
    });
    return normalizePaginated<ShowtimeListItem>(data);
  },
  showtimeDetail: async (
    showtimeId: number | string,
    schemaName?: string | null
  ): Promise<ShowtimeDetail> => {
    const { data } = await apiClient.get(`/operations/showtimes/${showtimeId}/`, {
      baseURL: getTenantApiBaseUrl(schemaName),
    });
    return data as ShowtimeDetail;
  },
};