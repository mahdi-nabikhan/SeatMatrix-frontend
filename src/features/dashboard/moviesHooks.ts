import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/errors";
import { dashboardMoviesApi, type MovieFormPayload } from "./moviesApi";

export const dashboardMovieKeys = {
  all: ["dashboard", "movies"] as const,
  list: (page: number) => [...dashboardMovieKeys.all, "list", page] as const,
  detail: (id: number) => [...dashboardMovieKeys.all, "detail", id] as const,
};

export function useDashboardMovies(page = 1) {
  return useQuery({
    queryKey: dashboardMovieKeys.list(page),
    queryFn: () => dashboardMoviesApi.list(page),
    placeholderData: keepPreviousData,
  });
}

export function useCreateMovie() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: MovieFormPayload) => dashboardMoviesApi.create(payload),
    onSuccess: () => {
      toast.success("فیلم جدید با موفقیت ثبت شد.");
      qc.invalidateQueries({ queryKey: dashboardMovieKeys.all });
      qc.invalidateQueries({ queryKey: ["cinemas", "movies"] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ثبت فیلم.")),
  });
}

export function useUpdateMovie() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<MovieFormPayload> }) =>
      dashboardMoviesApi.update(id, payload),
    onSuccess: () => {
      toast.success("اطلاعات فیلم بروزرسانی شد.");
      qc.invalidateQueries({ queryKey: dashboardMovieKeys.all });
      qc.invalidateQueries({ queryKey: ["cinemas", "movies"] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ویرایش فیلم.")),
  });
}

export function useDeleteMovie() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => dashboardMoviesApi.remove(id),
    onSuccess: (res) => {
      toast.success(res?.detail ?? "فیلم با موفقیت حذف شد.");
      qc.invalidateQueries({ queryKey: dashboardMovieKeys.all });
      qc.invalidateQueries({ queryKey: ["cinemas", "movies"] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در حذف فیلم.")),
  });
}