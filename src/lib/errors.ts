import axios from "axios";

export function getApiErrorMessage(error: unknown, fallback = "خطایی رخ داد. دوباره تلاش کنید."): string {
  if (!axios.isAxiosError(error)) return fallback;

  const data = error.response?.data;
  if (!data) return "ارتباط با سرور برقرار نشد.";
  if (typeof data === "string") return data;
  if (Array.isArray(data) && typeof data[0] === "string") return data[0];

  if (typeof data === "object") {
    const record = data as Record<string, unknown>;
    if (typeof record.detail === "string") return record.detail;
    if (typeof record.message === "string") return record.message;

    for (const value of Object.values(record)) {
      if (typeof value === "string") return value;
      if (Array.isArray(value) && typeof value[0] === "string") return value[0];
    }
  }

  return fallback;
}