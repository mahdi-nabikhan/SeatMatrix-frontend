const API_PROTOCOL = import.meta.env.VITE_API_PROTOCOL || "http";
const API_BASE_DOMAIN = import.meta.env.VITE_API_BASE_DOMAIN || "lvh.me:8088";

export function getTenantSubdomain(): string | null {
  const hostname = window.location.hostname;
  const baseHost = API_BASE_DOMAIN.split(":")[0];

  if (hostname === baseHost || hostname === "localhost" || hostname === "127.0.0.1") {
    return null;
  }

  if (hostname.endsWith(`.${baseHost}`)) {
    const sub = hostname.slice(0, -(baseHost.length + 1));
    return sub && sub !== "www" ? sub : null;
  }

  return null;
}

export function getApiBaseUrl(): string {
  const subdomain = getTenantSubdomain();
  return subdomain
    ? `${API_PROTOCOL}://${subdomain}.${API_BASE_DOMAIN}/api/v1`
    : `${API_PROTOCOL}://${API_BASE_DOMAIN}/api/v1`;
}

export function isTenantDomain(): boolean {
  return getTenantSubdomain() !== null;
}