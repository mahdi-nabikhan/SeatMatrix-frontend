export interface MovieListItem {
  id: number;
  title: string;
  duration_minutes?: number;
  poster?: string | null;
  is_active?: boolean;
  created_by_cinema?: number | null;
  created_by_cinema_name?: string | null;
  created_at?: string;
  genre?: string;
  genre_display?: string | null;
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




export const MOVIE_GENRES = [
  { value: "", label: "همه ژانرها" },
  { value: "ACTION", label: "اکشن" },
  { value: "DRAMA", label: "درام" },
  { value: "COMEDY", label: "کمدی" },
  { value: "SCI_FI", label: "علمی‌تخیلی" },
  { value: "THRILLER", label: "هیجان‌انگیز" },
  { value: "HORROR", label: "ترسناک" },
  { value: "ANIMATION", label: "انیمیشن" },
  { value: "OTHER", label: "سایر" },
] as const;

export interface MovieSearchParams {
  q?: string;
  genre?: string;
  min_duration?: number;
  max_duration?: number;
  only_showing?: boolean;
}

export interface MovieSearchResponse {
  engine: string;
  count: number;
  results: MovieListItem[];
}

export interface AIMovieAssistantPayload {
  prompt: string;
  limit?: number;
}

export interface AIMovieAssistantResponse {
  provider: string;
  answer: string;
  count: number;
  recommended_movies: MovieListItem[];
}