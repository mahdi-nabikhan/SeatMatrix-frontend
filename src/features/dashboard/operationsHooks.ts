import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/errors";
import {
  dashboardOperationsApi,
  type BulkCreateSeatsPayload,
  type CreateBranchPayload,
  type CreateHallPayload,
  type RegisterBranchAdminPayload,
  type UpdateBranchPayload,
  type UpdateHallPayload,
} from "./operationsApi";

export const dashboardOpKeys = {
  branches: ["dashboard", "branches"] as const,
  branchAdmins: (branchId: number) => ["dashboard", "branches", branchId, "admins"] as const,
  branchHalls: (branchId: number) => ["dashboard", "branches", branchId, "halls"] as const,
  hallSeats: (hallId: number) => ["dashboard", "halls", hallId, "seats"] as const,
};

export function useDashboardBranches() {
  return useQuery({
    queryKey: dashboardOpKeys.branches,
    queryFn: dashboardOperationsApi.listBranches,
  });
}

export function useCreateBranch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBranchPayload) => dashboardOperationsApi.createBranch(payload),
    onSuccess: () => {
      toast.success("شعبه جدید با موفقیت ثبت شد.");
      qc.invalidateQueries({ queryKey: dashboardOpKeys.branches });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ثبت شعبه.")),
  });
}

export function useUpdateBranch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateBranchPayload }) =>
      dashboardOperationsApi.updateBranch(id, payload),
    onSuccess: () => {
      toast.success("اطلاعات شعبه بروزرسانی شد.");
      qc.invalidateQueries({ queryKey: dashboardOpKeys.branches });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ویرایش شعبه.")),
  });
}

export function useDeactivateBranch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => dashboardOperationsApi.deactivateBranch(id),
    onSuccess: () => {
      toast.success("شعبه غیرفعال شد.");
      qc.invalidateQueries({ queryKey: dashboardOpKeys.branches });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در غیرفعال‌سازی شعبه.")),
  });
}

export function useBranchAdmins(branchId: number | null, enabled: boolean) {
  return useQuery({
    queryKey: dashboardOpKeys.branchAdmins(branchId ?? 0),
    queryFn: () => dashboardOperationsApi.listBranchAdmins(branchId!),
    enabled: Boolean(branchId) && enabled,
  });
}

export function useRegisterBranchAdmin(branchId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RegisterBranchAdminPayload) =>
      dashboardOperationsApi.registerBranchAdmin(branchId, payload),
    onSuccess: () => {
      toast.success("ادمین جدید برای شعبه ثبت شد.");
      qc.invalidateQueries({ queryKey: dashboardOpKeys.branchAdmins(branchId) });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ثبت ادمین شعبه.")),
  });
}

export function useRemoveBranchAdmin(branchId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (staffId: number) => dashboardOperationsApi.removeBranchAdmin(branchId, staffId),
    onSuccess: () => {
      toast.success("دسترسی ادمین از این شعبه حذف شد.");
      qc.invalidateQueries({ queryKey: dashboardOpKeys.branchAdmins(branchId) });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در حذف ادمین شعبه.")),
  });
}

export function useBranchHalls(branchId: number | null) {
  return useQuery({
    queryKey: dashboardOpKeys.branchHalls(branchId ?? 0),
    queryFn: () => dashboardOperationsApi.listBranchHalls(branchId!),
    enabled: Boolean(branchId),
  });
}

export function useCreateHall(branchId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateHallPayload) => dashboardOperationsApi.createHall(branchId, payload),
    onSuccess: () => {
      toast.success("سالن جدید با موفقیت اضافه شد.");
      qc.invalidateQueries({ queryKey: dashboardOpKeys.branchHalls(branchId) });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ثبت سالن.")),
  });
}

export function useUpdateHall(branchId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ hallId, payload }: { hallId: number; payload: UpdateHallPayload }) =>
      dashboardOperationsApi.updateHall(hallId, payload),
    onSuccess: () => {
      toast.success("وضعیت سالن بروزرسانی شد.");
      qc.invalidateQueries({ queryKey: dashboardOpKeys.branchHalls(branchId) });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ویرایش سالن.")),
  });
}

export function useDeactivateHall(branchId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (hallId: number) => dashboardOperationsApi.deactivateHall(hallId),
    onSuccess: () => {
      toast.success("سالن غیرفعال شد.");
      qc.invalidateQueries({ queryKey: dashboardOpKeys.branchHalls(branchId) });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در غیرفعال‌سازی سالن.")),
  });
}

export function useHallSeats(hallId: number | null) {
  return useQuery({
    queryKey: dashboardOpKeys.hallSeats(hallId ?? 0),
    queryFn: () => dashboardOperationsApi.listHallSeats(hallId!),
    enabled: Boolean(hallId),
  });
}

export function useBulkCreateSeats(hallId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BulkCreateSeatsPayload) => dashboardOperationsApi.bulkCreateSeats(payload),
    onSuccess: () => {
      toast.success("چیدمان صندلی‌ها با موفقیت ثبت شد.");
      qc.invalidateQueries({ queryKey: dashboardOpKeys.hallSeats(hallId) });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در ثبت صندلی‌ها.")),
  });
}

export function useToggleSeatVip(hallId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ seatId, isVip }: { seatId: number; isVip: boolean }) =>
      dashboardOperationsApi.updateSeat(seatId, { is_vip: isVip }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: dashboardOpKeys.hallSeats(hallId) });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در تغییر وضعیت صندلی.")),
  });
}

export function useDeleteSeat(hallId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (seatId: number) => dashboardOperationsApi.deleteSeat(seatId),
    onSuccess: () => {
      toast.success("صندلی حذف شد.");
      qc.invalidateQueries({ queryKey: dashboardOpKeys.hallSeats(hallId) });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "خطا در حذف صندلی.")),
  });
}