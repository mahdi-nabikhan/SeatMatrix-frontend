import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authKeys } from "../auth/keys"; 
import { apiClient } from "@/lib/apiClient";
import { getApiErrorMessage } from "@/lib/errors";

export interface DashboardCinemaDetail {
  id: number;
  name: string;
  description?: string | null;
  image?: string | null;
  schema_name: string;
  created_at?: string;
}

export interface UpdateCinemaPayload {
  name?: string;
  description?: string;
  image?: File | null;
}

export const dashboardCinemaKeys = {
  detail: (id: number) => ["dashboard", "cinema", id] as const,
};

export function useDashboardCinemaDetail(cinemaId: number | null) {
  return useQuery({
    queryKey: dashboardCinemaKeys.detail(cinemaId ?? 0),
    queryFn: async (): Promise<DashboardCinemaDetail> => {
      const { data } = await apiClient.get(`/cinemas/detail/${cinemaId}/`);
      return data as DashboardCinemaDetail;
    },
    enabled: Boolean(cinemaId),
  });
}

export function useUpdateCinema(cinemaId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateCinemaPayload) => {
      const fd = new FormData();
      if (payload.name !== undefined) fd.append("name", payload.name);
      if (payload.description !== undefined) fd.append("description", payload.description);
      if (payload.image) fd.append("image", payload.image);

      const { data } = await apiClient.patch(`/cinemas/update/${cinemaId}/`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data as DashboardCinemaDetail;
    },
    onSuccess: () => {
      toast.success("تنظیمات سینما با موفقیت ذخیره شد.");
      qc.invalidateQueries({ queryKey: dashboardCinemaKeys.detail(cinemaId) });
      qc.invalidateQueries({ queryKey: authKeys.me() });
      qc.invalidateQueries({ queryKey: ["cinemas"] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در بروزرسانی اطلاعات سینما.")),
  });
}

export function useDeleteCinema() {
  return useMutation({
    mutationFn: async () => {
      await apiClient.delete("/cinemas/delete/");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در حذف سینما.")),
  });
}