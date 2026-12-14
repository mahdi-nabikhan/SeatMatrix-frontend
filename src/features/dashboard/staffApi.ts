import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";

export interface StaffProfile {
  id: number;
  email: string;
  username: string;
  phone_number: string;
  shift: string;
  is_active: boolean;
}

export interface UpdateStaffPayload {
  shift?: string;
  is_active?: boolean;
}

function normalizeStaffList(data: unknown): StaffProfile[] {
  if (Array.isArray(data)) return data as StaffProfile[];
  const obj = (data ?? {}) as { results?: StaffProfile[] };
  return Array.isArray(obj.results) ? obj.results : [];
}

export const staffKeys = {
  all: ["dashboard", "staff"] as const,
  list: ["dashboard", "staff", "list"] as const,
  me: ["dashboard", "staff", "me"] as const,
};

export const staffApi = {
  list: async (): Promise<StaffProfile[]> => {
    const { data } = await apiClient.get("/profiles/admin/staff/");
    return normalizeStaffList(data);
  },
  getMe: async (): Promise<StaffProfile> => {
    const { data } = await apiClient.get<StaffProfile>("/profiles/admin/staff/me/");
    return data;
  },
  updateMe: async (payload: UpdateStaffPayload): Promise<StaffProfile> => {
    const { data } = await apiClient.patch<StaffProfile>("/profiles/admin/staff/me/", payload);
    return data;
  },
  updateById: async (id: number, payload: UpdateStaffPayload): Promise<StaffProfile> => {
    const { data } = await apiClient.patch<StaffProfile>(`/profiles/admin/staff/${id}/`, payload);
    return data;
  },
  deleteById: async (id: number): Promise<void> => {
    await apiClient.delete(`/profiles/admin/staff/${id}/`);
  },
};

export function useStaffList(enabled = true) {
  return useQuery({
    queryKey: staffKeys.list,
    queryFn: staffApi.list,
    enabled,
  });
}

export function useStaffMe(enabled = true) {
  return useQuery({
    queryKey: staffKeys.me,
    queryFn: staffApi.getMe,
    enabled,
  });
}

export function useUpdateStaffMe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateStaffPayload) => staffApi.updateMe(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.me });
    },
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateStaffPayload }) =>
      staffApi.updateById(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.list });
    },
  });
}

export function useDeleteStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => staffApi.deleteById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: staffKeys.list });
    },
  });
}