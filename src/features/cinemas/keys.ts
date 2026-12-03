export const cinemaKeys = {
  all: ["cinemas"] as const,
  list: () => [...cinemaKeys.all, "list"] as const,
  detail: (id: number | string) => [...cinemaKeys.all, "detail", String(id)] as const,
};