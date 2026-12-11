export const cinemaKeys = {
  all: ["cinemas"] as const,
  list: () => [...cinemaKeys.all, "list"] as const,
  detail: (id: number | string) => [...cinemaKeys.all, "detail", String(id)] as const,
  branchMovies: (branchId: number | string, schemaName?: string | null, page = 1) =>
    [...cinemaKeys.all, "branch-movies", String(branchId), schemaName ?? "current", page] as const,
};