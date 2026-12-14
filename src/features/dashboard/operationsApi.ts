import { apiClient } from "@/lib/apiClient";

export const HALL_TYPES = [
  { value: "STANDARD", label: "استاندارد" },
  { value: "VIP", label: "وی‌آی‌پی (VIP)" },
  { value: "IMAX", label: "آیمکس (IMAX)" },
  { value: "3D", label: "سه‌بعدی" },
] as const;

export type HallType = (typeof HALL_TYPES)[number]["value"];

export interface DashboardBranch {
  id: number;
  branch_name: string;
  cover_image?: string | null;
  phone_number?: string | null;
  city?: string | null;
  province?: string | null;
  facilities?: string[];
  is_active: boolean;
}

export interface CreateBranchPayload {
  branch_name: string;
  phone_number?: string;
  facilities?: string[];
  address: {
    province: string;
    city: string;
    full_address: string;
    postal_code?: string;
  };
}

export interface UpdateBranchPayload {
  branch_name?: string;
  phone_number?: string;
  facilities?: string[];
  is_active?: boolean;
}

export interface DashboardHall {
  id: number;
  branch: number;
  name: string;
  hall_type: HallType;
  hall_type_display?: string;
  image?: string | null;
  capacity: number;
  is_active: boolean;
}

export interface CreateHallPayload {
  name: string;
  hall_type: HallType;
  capacity: number;
  is_active?: boolean;
}

export interface UpdateHallPayload {
  name?: string;
  hall_type?: HallType;
  capacity?: number;
  is_active?: boolean;
}

export interface DashboardSeat {
  id: number;
  hall: number;
  row_label: string;
  seat_number: number;
  is_vip: boolean;
}

export interface BulkCreateSeatsPayload {
  hall: number;
  rows: string[];
  seats_per_row: number;
  vip_rows?: string[];
}

export interface BranchAdminItem {
  id: number;
  shift?: string;
  is_active?: boolean;
  username?: string;
  email?: string;
  phone_number?: string;
  user?: {
    id?: number;
    username?: string;
    email?: string;
    phone_number?: string;
  };
}

export interface RegisterBranchAdminPayload {
  username: string;
  email: string;
  phone_number: string;
  password: string;
  shift: string;
}

function extractList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && "results" in data && Array.isArray((data as { results: unknown }).results)) {
    return (data as { results: T[] }).results;
  }
  return [];
}

export const dashboardOperationsApi = {
  // Branches
  listBranches: async (): Promise<DashboardBranch[]> => {
    const { data } = await apiClient.get("/operations/branches/", { params: { page_size: 100 } });
    return extractList<DashboardBranch>(data);
  },

  createBranch: async (payload: CreateBranchPayload) => {
    const { data } = await apiClient.post("/operations/branches/register/", payload);
    return data;
  },

  updateBranch: async (id: number, payload: UpdateBranchPayload) => {
    const { data } = await apiClient.patch(`/operations/branches/${id}/manage/`, payload);
    return data;
  },

  deactivateBranch: async (id: number) => {
    const { data } = await apiClient.delete(`/operations/branches/${id}/manage/`);
    return data;
  },

  // Branch Admins
  listBranchAdmins: async (branchId: number): Promise<BranchAdminItem[]> => {
    const { data } = await apiClient.get(`/operations/branches/${branchId}/admins/`);
    return extractList<BranchAdminItem>(data);
  },

  registerBranchAdmin: async (branchId: number, payload: RegisterBranchAdminPayload) => {
    const { data } = await apiClient.post(`/operations/branches/${branchId}/admins/register/`, payload);
    return data;
  },

  removeBranchAdmin: async (branchId: number, staffId: number) => {
    await apiClient.delete(`/operations/branches/${branchId}/admins/${staffId}/`);
  },

  // Halls
  listBranchHalls: async (branchId: number): Promise<DashboardHall[]> => {
    const { data } = await apiClient.get(`/operations/branches/${branchId}/halls/`);
    return extractList<DashboardHall>(data);
  },

  createHall: async (branchId: number, payload: CreateHallPayload): Promise<DashboardHall> => {
    const { data } = await apiClient.post(`/operations/branches/${branchId}/halls/`, payload);
    return data as DashboardHall;
  },

  updateHall: async (hallId: number, payload: UpdateHallPayload) => {
    const { data } = await apiClient.patch(`/operations/halls/${hallId}/manage/`, payload);
    return data;
  },

  deactivateHall: async (hallId: number) => {
    const { data } = await apiClient.delete(`/operations/halls/${hallId}/manage/`);
    return data;
  },

  // Seats
  listHallSeats: async (hallId: number): Promise<DashboardSeat[]> => {
    const { data } = await apiClient.get(`/operations/halls/${hallId}/seats/`, {
      params: { page_size: 500 },
    });
    return extractList<DashboardSeat>(data);
  },

  bulkCreateSeats: async (payload: BulkCreateSeatsPayload) => {
    const { data } = await apiClient.post("/operations/seats/bulk-create/", payload);
    return data;
  },

  updateSeat: async (seatId: number, payload: Partial<Pick<DashboardSeat, "row_label" | "seat_number" | "is_vip">>) => {
    const { data } = await apiClient.patch(`/operations/seats/${seatId}/manage/`, payload);
    return data;
  },

  deleteSeat: async (seatId: number) => {
    await apiClient.delete(`/operations/seats/${seatId}/manage/`);
  },
};