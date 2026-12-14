import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/errors";
import {
  dashboardShowtimesApi,
  type CreateShowtimePayload,
  type ShowtimeFilterParams,
  type ShowtimeSeatStatus,
  type UpdateShowtimePayload,
} from "./showtimesApi";

export const dashboardShowtimeKeys = {
  all: ["dashboard", "showtimes"] as const,
  list: (params: ShowtimeFilterParams) => [...dashboardShowtimeKeys.all, "list", params] as const,
  detail: (id: number) => [...dashboardShowtimeKeys.all, "detail", id] as const,
};

export function useDashboardShowtimes(params: ShowtimeFilterParams, enabled = true) {
  return useQuery({
    queryKey: dashboardShowtimeKeys.list(params),
    queryFn: () => dashboardShowtimesApi.list(params),
    enabled,
  });
}

export function useDashboardShowtimeDetail(showtimeId: number | null) {
  return useQuery({
    queryKey: dashboardShowtimeKeys.detail(showtimeId ?? 0),
    queryFn: () => dashboardShowtimesApi.detail(showtimeId!),
    enabled: Boolean(showtimeId),
  });
}

export function useCreateShowtime() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateShowtimePayload) => dashboardShowtimesApi.create(payload),
    onSuccess: () => {
      toast.success("سانس جدید با موفقیت ثبت شد.");
      qc.invalidateQueries({ queryKey: dashboardShowtimeKeys.all });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ثبت سانس.")),
  });
}

export function useUpdateShowtime() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateShowtimePayload }) =>
      dashboardShowtimesApi.update(id, payload),
    onSuccess: (_data, vars) => {
      toast.success("سانس بروزرسانی شد.");
      qc.invalidateQueries({ queryKey: dashboardShowtimeKeys.all });
      qc.invalidateQueries({ queryKey: dashboardShowtimeKeys.detail(vars.id) });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ویرایش سانس.")),
  });
}

export function useDeleteShowtime() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => dashboardShowtimesApi.remove(id),
    onSuccess: () => {
      toast.success("سانس حذف شد.");
      qc.invalidateQueries({ queryKey: dashboardShowtimeKeys.all });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در حذف سانس.")),
  });
}

export function useUpdateShowtimeSeatStatus(showtimeId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      showtimeSeatId,
      status,
    }: {
      showtimeSeatId: number;
      status: ShowtimeSeatStatus;
    }) => dashboardShowtimesApi.updateSeatStatus(showtimeSeatId, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: dashboardShowtimeKeys.detail(showtimeId) });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در تغییر وضعیت صندلی.")),
  });
}