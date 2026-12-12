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
  list: async (page = 1): Promise<PaginatedResponse<CinemaListItem>> => {
    const { data } = await apiClient.get("/cinemas/list/", { params: { page } });
    return normalizePaginated<CinemaListItem>(data);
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

  listMovies: async (page = 1): Promise<PaginatedResponse<MovieListItem>> => {
    const { data } = await apiClient.get("/cinemas/movies/", { params: { page } });
    return normalizePaginated<MovieListItem>(data);
  },

  getMovieDetail: async (id: number | string): Promise<MovieDetail> => {
    const { data } = await apiClient.get(`/cinemas/movies/${id}/`);
    return data as MovieDetail;
  },
};