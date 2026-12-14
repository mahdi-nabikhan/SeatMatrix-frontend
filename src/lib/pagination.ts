export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export function normalizePaginated<T>(data: unknown): PaginatedResponse<T> {
  if (
    data &&
    typeof data === "object" &&
    "results" in data &&
    Array.isArray((data as PaginatedResponse<T>).results)
  ) {
    return data as PaginatedResponse<T>;
  }
  if (Array.isArray(data)) {
    return { count: data.length, next: null, previous: null, results: data as T[] };
  }
  return { count: 0, next: null, previous: null, results: [] };
}