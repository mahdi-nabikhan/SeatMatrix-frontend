export interface MovieListItem {
  id: number;
  title: string;
  poster?: string | null;
  duration_minutes?: number;
  genre?: string;
  release_date?: string;
}


export interface CinemaManagerDetail {
  id: number;
  bank_iban: string | null;
  user: {
    email: string;
    phone_number: string;
    username: string;
  };
}

export interface CinemaListItem {
  id?: number;
  schema_name?: string;
  name: string;
  image: string | null;
  description: string | null;
  created_at: string;
}

export interface CinemaDetail extends CinemaListItem {
  id: number;
  schema_name: string;
  manager: CinemaManagerDetail | null;
}

export interface CinemaRegisterPayload {
  schema_name: string;
  name: string;
  description?: string;
  manager: {
    bank_iban?: string;
    user: {
      username: string;
      email: string;
      phone_number: string;
      password: string;
      confirm_password: string;
    };
  };
}

export interface CinemaRegisterResponse {
  id: number;
  name: string;
  schema_name: string;
  description?: string | null;
}


export interface MovieGalleryImage {
  id: number;
  image: string;
  caption?: string | null;
  uploaded_at?: string;
}

export interface MovieDetail extends MovieListItem {
  description?: string;
  trailer?: string | null;
  is_active?: boolean;
  created_at?: string;
  gallery_images?: MovieGalleryImage[];
}