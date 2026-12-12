export const cinemaKeys = {
  all: ["cinemas"] as const,
  list: (page = 1) => [...cinemaKeys.all, "list", page] as const,
  detail: (id: number | string) => [...cinemaKeys.all, "detail", String(id)] as const,
  movies: (page = 1) => [...cinemaKeys.all, "movies", page] as const,
  movieDetail: (id: number | string) => [...cinemaKeys.all, "movies", "detail", String(id)] as const,
  branchMovies: (branchId: number | string, schemaName?: string | null, page = 1) =>
    [...cinemaKeys.all, "branch-movies", String(branchId), schemaName ?? "current", page] as const,
};