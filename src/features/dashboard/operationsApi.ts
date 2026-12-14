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
  cover_image?: File | null;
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
  cover_image?: File | null;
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
  image?: File | null;
}

export interface UpdateHallPayload {
  name?: string;
  hall_type?: HallType;
  capacity?: number;
  is_active?: boolean;
  image?: File | null;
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

export const dashboardOperationsApi = {
  // Branches
  listBranches: async (): Promise<DashboardBranch[]> => {
    const { data } = await apiClient.get("/operations/branches/", { params: { page_size: 100 } });
    return extractList<DashboardBranch>(data);
  },

  createBranch: async (payload: CreateBranchPayload) => {
    const { cover_image, ...jsonPayload } = payload;
    const { data: created } = await apiClient.post("/operations/branches/register/", jsonPayload);

    if (cover_image && created?.id) {
      const formData = new FormData();
      formData.append("cover_image", cover_image);
      const { data: updated } = await apiClient.patch(
        `/operations/branches/${created.id}/manage/`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return updated;
    }

    return created;
  },

  updateBranch: async (id: number, payload: UpdateBranchPayload) => {
    if (payload.cover_image) {
      const formData = new FormData();
      if (payload.branch_name !== undefined) formData.append("branch_name", payload.branch_name);
      if (payload.phone_number !== undefined) formData.append("phone_number", payload.phone_number);
      if (payload.is_active !== undefined) formData.append("is_active", String(payload.is_active));
      if (payload.facilities !== undefined) {
        formData.append("facilities", JSON.stringify(payload.facilities));
      }
      formData.append("cover_image", payload.cover_image);

      const { data } = await apiClient.patch(`/operations/branches/${id}/manage/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    }

    const jsonPayload: Record<string, unknown> = {};
    if (payload.branch_name !== undefined) jsonPayload.branch_name = payload.branch_name;
    if (payload.phone_number !== undefined) jsonPayload.phone_number = payload.phone_number;
    if (payload.facilities !== undefined) jsonPayload.facilities = payload.facilities;
    if (payload.is_active !== undefined) jsonPayload.is_active = payload.is_active;

    const { data } = await apiClient.patch(`/operations/branches/${id}/manage/`, jsonPayload);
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
    const { data } = await apiClient.post(
      `/operations/branches/${branchId}/admins/register/`,
      payload
    );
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
    if (payload.image) {
      const formData = new FormData();
      formData.append("name", payload.name);
      formData.append("hall_type", payload.hall_type);
      formData.append("capacity", String(payload.capacity));
      if (payload.is_active !== undefined) {
        formData.append("is_active", String(payload.is_active));
      }
      formData.append("image", payload.image);

      const { data } = await apiClient.post(`/operations/branches/${branchId}/halls/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data as DashboardHall;
    }

    const { data } = await apiClient.post(`/operations/branches/${branchId}/halls/`, {
      name: payload.name,
      hall_type: payload.hall_type,
      capacity: payload.capacity,
      is_active: payload.is_active,
    });
    return data as DashboardHall;
  },

  updateHall: async (hallId: number, payload: UpdateHallPayload) => {
    if (payload.image) {
      const formData = new FormData();
      if (payload.name !== undefined) formData.append("name", payload.name);
      if (payload.hall_type !== undefined) formData.append("hall_type", payload.hall_type);
      if (payload.capacity !== undefined) formData.append("capacity", String(payload.capacity));
      if (payload.is_active !== undefined) formData.append("is_active", String(payload.is_active));
      formData.append("image", payload.image);

      const { data } = await apiClient.patch(`/operations/halls/${hallId}/manage/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    }

    const jsonPayload: Record<string, unknown> = {};
    if (payload.name !== undefined) jsonPayload.name = payload.name;
    if (payload.hall_type !== undefined) jsonPayload.hall_type = payload.hall_type;
    if (payload.capacity !== undefined) jsonPayload.capacity = payload.capacity;
    if (payload.is_active !== undefined) jsonPayload.is_active = payload.is_active;

    const { data } = await apiClient.patch(`/operations/halls/${hallId}/manage/`, jsonPayload);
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

  updateSeat: async (
    seatId: number,
    payload: Partial<Pick<DashboardSeat, "row_label" | "seat_number" | "is_vip">>
  ) => {
    const { data } = await apiClient.patch(`/operations/seats/${seatId}/manage/`, payload);
    return data;
  },

  deleteSeat: async (seatId: number) => {
    await apiClient.delete(`/operations/seats/${seatId}/manage/`);
  },
};