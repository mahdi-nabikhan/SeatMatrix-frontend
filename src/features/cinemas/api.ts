import { apiClient } from "@/lib/apiClient";
import { normalizePaginated, type PaginatedResponse } from "@/lib/pagination";
import { getTenantApiBaseUrl } from "@/lib/tenant";
import type {
  CinemaDetail,
  CinemaListItem,
  CinemaRegisterPayload,
  MovieListItem,
  MovieDetail,
  AIMovieAssistantPayload,
  AIMovieAssistantResponse,
  MovieSearchResponse,
  MovieSearchParams
} from "./types";

export const cinemaApi = {
  list: async (page = 1, search = ""): Promise<PaginatedResponse<CinemaListItem>> => {
    const params: Record<string, string | number> = { page };
    if (search.trim()) params.search = search.trim();
    const { data } = await apiClient.get("/cinemas/list/", { params });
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
  searchMovies: async (params: MovieSearchParams): Promise<MovieSearchResponse> => {
    const queryParams: Record<string, string | number | boolean> = {};
    if (params.q?.trim()) queryParams.q = params.q.trim();
    if (params.genre) queryParams.genre = params.genre;
    if (params.min_duration) queryParams.min_duration = params.min_duration;
    if (params.max_duration) queryParams.max_duration = params.max_duration;
    if (params.only_showing) queryParams.only_showing = true;

    const { data } = await apiClient.get("/cinemas/movies/search/", { params: queryParams });
    return data as MovieSearchResponse;
  },

  askMovieAssistant: async (
    payload: AIMovieAssistantPayload
  ): Promise<AIMovieAssistantResponse> => {
    const { data } = await apiClient.post("/cinemas/movies/ai-assistant/", payload);
    return data as AIMovieAssistantResponse;
  },
};