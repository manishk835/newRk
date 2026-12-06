// lib/api/client.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getCsrfToken(): Promise<string> {
  const response = await fetch(`${API_URL}/api/auth/csrf`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not initialize secure session");
  const data = await response.json();
  if (!data?.csrfToken) throw new Error("CSRF token missing");
  return data.csrfToken;
}

/* Generic API client. Cookie-authenticated mutations automatically include CSRF. */
export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  try {
    const url = `${API_URL}/api${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
    const method = (options.method || "GET").toUpperCase();
    const headers = new Headers(options.headers || {});
    const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

    if (!isFormData && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
      headers.set("X-CSRF-Token", await getCsrfToken());
    }

    const res = await fetch(url, {
      ...options,
      method,
      credentials: "include",
      headers,
    });

    let data: any = null;
    try {
      const responseText = await res.text();
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = null;
    }

    if (!res.ok) {
      const message = data?.message || `HTTP ${res.status}`;
      if (res.status === 401) throw new Error("Unauthorized");
      throw new Error(message);
    }

    return data;
  } catch (error: any) {
    const message = error?.message || "Request failed";
    if (message === "Failed to fetch") console.error("Network error:", message);
    throw error;
  }
}
