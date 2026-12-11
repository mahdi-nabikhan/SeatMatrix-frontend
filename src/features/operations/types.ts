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

export interface HallGalleryImage {
  id: number;
  image: string;
  caption?: string | null;
  uploaded_at: string;
}

export interface HallDetail {
  id: number;
  branch: CinemaBranchListItem;
  name: string;
  hall_type: HallType;
  hall_type_display: string;
  image?: string | null;
  capacity: number;
  is_active: boolean;
  gallery_images: HallGalleryImage[];
}

export interface ShowtimeListItem {
  id: number;
  movie: number;
  movie_title: string;
  hall: number;
  hall_name: string;
  branch_name: string;
  start_time: string;
  base_price: string | number;
}


export type ShowtimeSeatStatus = "AVAILABLE" | "RESERVED" | "SOLD";

export interface ShowtimeSeat {
  id: number;
  seat: number;
  row_label: string;
  seat_number: number;
  is_vip: boolean;
  status: ShowtimeSeatStatus;
  status_display: string;
}

export interface MovieGalleryImage {
  id: number;
  image: string;
  caption?: string | null;
  uploaded_at: string;
}

export interface ShowtimeMovie {
  id: number;
  title: string;
  description: string;
  genre: string;
  genre_display: string;
  duration_minutes: number;
  poster?: string | null;
  trailer?: string | null;
  gallery_images: MovieGalleryImage[];
}

export interface ShowtimeDetail {
  id: number;
  movie: ShowtimeMovie;
  hall: number;
  hall_name: string;
  branch_name: string;
  start_time: string;
  base_price: string | number;
  showtime_seats: ShowtimeSeat[];
}