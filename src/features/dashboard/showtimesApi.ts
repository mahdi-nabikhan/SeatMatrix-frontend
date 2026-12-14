import { apiClient } from "@/lib/apiClient";

export type ShowtimeSeatStatus = "AVAILABLE" | "RESERVED" | "SOLD";

export interface DashboardShowtimeItem {
  id: number;
  movie: number;
  movie_title: string;
  hall: number;
  hall_name: string;
  branch_name: string;
  start_time: string;
  base_price: string | number;
}

export interface DashboardShowtimeSeat {
  id: number;
  seat: number;
  row_label: string;
  seat_number: number;
  is_vip: boolean;
  status: ShowtimeSeatStatus;
  status_display: string;
}

export interface DashboardShowtimeDetail {
  id: number;
  movie: {
    id: number;
    title: string;
  };
  hall: number;
  hall_name: string;
  branch_name: string;
  start_time: string;
  base_price: string | number;
  showtime_seats: DashboardShowtimeSeat[];
}

export interface CreateShowtimePayload {
  hall: number;
  movie: number;
  start_time: string;
  base_price: number;
}

export interface UpdateShowtimePayload {
  movie?: number;
  start_time?: string;
  base_price?: number;
}

export interface ShowtimeFilterParams {
  branch?: number;
  hall?: number;
  movie?: number;
}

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

export const dashboardShowtimesApi = {
  list: async (params: ShowtimeFilterParams = {}): Promise<DashboardShowtimeItem[]> => {
    const query: Record<string, number> = { page_size: 100 };
    if (params.branch) query.branch = params.branch;
    if (params.hall) query.hall = params.hall;
    if (params.movie) query.movie = params.movie;
    const { data } = await apiClient.get("/operations/showtimes/", { params: query });
    return extractList<DashboardShowtimeItem>(data);
  },

  detail: async (id: number): Promise<DashboardShowtimeDetail> => {
    const { data } = await apiClient.get(`/operations/showtimes/${id}/`);
    return data as DashboardShowtimeDetail;
  },

  create: async (payload: CreateShowtimePayload) => {
    const { data } = await apiClient.post("/operations/showtimes/create/", payload);
    return data;
  },

  update: async (id: number, payload: UpdateShowtimePayload) => {
    const { data } = await apiClient.patch(`/operations/showtimes/${id}/manage/`, payload);
    return data;
  },

  remove: async (id: number) => {
    await apiClient.delete(`/operations/showtimes/${id}/manage/`);
  },

  updateSeatStatus: async (showtimeSeatId: number, status: ShowtimeSeatStatus) => {
    const { data } = await apiClient.patch(`/operations/showtime-seats/${showtimeSeatId}/status/`, {
      status,
    });
    return data;
  },
};