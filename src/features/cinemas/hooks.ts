import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/errors";
import { cinemaApi } from "./api";
import { cinemaKeys } from "./keys";

export function useCinemas(page = 1) {
  return useQuery({
    queryKey: cinemaKeys.list(page),
    queryFn: () => cinemaApi.list(page),
    staleTime: 1000 * 60 * 2,
    placeholderData: keepPreviousData,
  });
}

export function useCinemaDetail(id?: string) {
  return useQuery({
    queryKey: cinemaKeys.detail(id ?? ""),
    queryFn: () => cinemaApi.detail(id!),
    enabled: Boolean(id),
  });
}

export function useBranchMovies(branchId?: string, schemaName?: string | null, page = 1) {
  return useQuery({
    queryKey: cinemaKeys.branchMovies(branchId ?? "", schemaName, page),
    queryFn: () => cinemaApi.listBranchMovies(branchId!, schemaName, page),
    enabled: Boolean(branchId),
    placeholderData: keepPreviousData,
  });
}

export function useRegisterCinema() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cinemaApi.register,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cinemaKeys.list() });
      toast.success("سینما و حساب مدیر با موفقیت ثبت شدند.");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "ثبت سینما ناموفق بود.")),
  });
}


export function useMovies(page = 1) {
  return useQuery({
    queryKey: cinemaKeys.movies(page),
    queryFn: () => cinemaApi.listMovies(page),
    staleTime: 1000 * 60 * 2,
    placeholderData: keepPreviousData,
  });
}



export function useMovieDetail(id?: number | string) {
  return useQuery({
    queryKey: cinemaKeys.movieDetail(id ?? ""),
    queryFn: () => cinemaApi.getMovieDetail(id!),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });
}