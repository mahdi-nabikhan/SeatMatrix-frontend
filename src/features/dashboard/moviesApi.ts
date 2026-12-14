import { apiClient } from "@/lib/apiClient";
import type { MovieListItem } from "@/features/cinemas/types";

export interface DashboardMovieDetail extends MovieListItem {
  description?: string;
  genre?: string;
  trailer?: string | null;
}

export interface PaginatedMovies {
  count: number;
  next: string | null;
  previous: string | null;
  results: MovieListItem[];
}

export interface MovieFormPayload {
  title: string;
  description: string;
  genre: string;
  duration_minutes: number;
  poster?: File | null;
  trailer?: File | null;
  is_active?: boolean;
}

function buildMovieFormData(payload: Partial<MovieFormPayload>): FormData {
  const fd = new FormData();
  if (payload.title !== undefined) fd.append("title", payload.title);
  if (payload.description !== undefined) fd.append("description", payload.description);
  if (payload.genre !== undefined) fd.append("genre", payload.genre);
  if (payload.duration_minutes !== undefined) {
    fd.append("duration_minutes", String(payload.duration_minutes));
  }
  if (payload.is_active !== undefined) {
    fd.append("is_active", String(payload.is_active));
  }
  if (payload.poster) fd.append("poster", payload.poster);
  if (payload.trailer) fd.append("trailer", payload.trailer);
  return fd;
}

function normalizePaginated(data: unknown): PaginatedMovies {
  if (Array.isArray(data)) {
    return { count: data.length, next: null, previous: null, results: data as MovieListItem[] };
  }
  const obj = (data ?? {}) as Partial<PaginatedMovies>;
  const results = Array.isArray(obj.results) ? obj.results : [];
  return {
    count: typeof obj.count === "number" ? obj.count : results.length,
    next: obj.next ?? null,
    previous: obj.previous ?? null,
    results,
  };
}

export const dashboardMoviesApi = {
  list: async (page = 1): Promise<PaginatedMovies> => {
    const { data } = await apiClient.get("/cinemas/movies/", { params: { page } });
    return normalizePaginated(data);
  },

  detail: async (id: number): Promise<DashboardMovieDetail> => {
    const { data } = await apiClient.get(`/cinemas/movies/${id}/`);
    return data as DashboardMovieDetail;
  },

  create: async (payload: MovieFormPayload) => {
    const formData = buildMovieFormData(payload);
    const { data } = await apiClient.post("/cinemas/movies/register/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  update: async (id: number, payload: Partial<MovieFormPayload>) => {
    const formData = buildMovieFormData(payload);
    const { data } = await apiClient.patch(`/cinemas/movies/${id}/manage/`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  remove: async (id: number): Promise<{ detail?: string } | null> => {
    const { data } = await apiClient.delete(`/cinemas/movies/${id}/manage/`);
    return (data as { detail?: string }) ?? null;
  },
};