import { apiClient } from "@/lib/apiClient";
import { normalizePaginated, type PaginatedResponse } from "@/lib/pagination";
import { getTenantApiBaseUrl } from "@/lib/tenant";
import type {
  CinemaDetail,
  CinemaListItem,
  CinemaRegisterPayload,
  MovieListItem,
} from "./types";

export const cinemaApi = {
  list: async (): Promise<CinemaListItem[]> => {
    const { data } = await apiClient.get("/cinemas/list/");

    if (Array.isArray(data)) return data as CinemaListItem[];
    if (data && Array.isArray(data.results)) return data.results as CinemaListItem[];
    return [];
  },

  detail: async (id: number | string): Promise<CinemaDetail> => {
    const { data } = await apiClient.get(`/cinemas/detail/${id}/`);
    return data as CinemaDetail;
  },

  register: async (payload: CinemaRegisterPayload): Promise<CinemaDetail> => {
    const { data } = await apiClient.post("/cinemas/register/", payload);
    return data as CinemaDetail;
  },

  listBranchMovies: async (
    branchId: number | string,
    schemaName?: string | null,
    page = 1
  ): Promise<PaginatedResponse<MovieListItem>> => {
    const { data } = await apiClient.get(`/cinemas/branches/${branchId}/movies/`, {
      baseURL: getTenantApiBaseUrl(schemaName),
      params: { page },
    });
    return normalizePaginated<MovieListItem>(data);
  },
};