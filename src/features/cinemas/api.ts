import { apiClient } from "@/lib/apiClient";
import type { CinemaDetail, CinemaListItem, CinemaRegisterPayload } from "./types";

export const cinemaApi = {
  list: async (): Promise<CinemaListItem[]> => {
    const { data } = await apiClient.get("/cinemas/list/");
    // پشتیبانی هم‌زمان از خروجی آرایه ساده و خروجی Paginated در DRF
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
};