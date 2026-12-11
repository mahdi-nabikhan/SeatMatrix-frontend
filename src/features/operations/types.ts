export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface BranchAddress {
  id: number;
  province: string;
  city: string;
  full_address: string;
  postal_code: string | null;
  latitude: string | null;
  longitude: string | null;
}

export interface BranchImage {
  id: number;
  image: string;
  caption: string | null;
  uploaded_at: string;
}

export interface CinemaBranchListItem {
  id: number;
  branch_name: string;
  cover_image: string | null;
  phone_number: string | null;
  city: string;
  province: string;
  is_active: boolean;
}

export interface CinemaBranchDetail {
  id: number;
  branch_name: string;
  cover_image: string | null;
  phone_number: string | null;
  facilities: string[];
  is_active: boolean;
  address: BranchAddress;
  gallery_images: BranchImage[];
}

export type HallType = "STANDARD" | "VIP" | "IMAX" | "3D";

export interface HallItem {
  id: number;
  branch: number;
  name: string;
  hall_type: HallType;
  hall_type_display: string;
  image: string | null;
  capacity: number;
  is_active: boolean;
}