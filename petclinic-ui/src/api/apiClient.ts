import { useAuth } from "../auth/AuthContext";

const GATEWAY_BASE_URL = "http://localhost:8080";

export async function apiFetch(
  path: string,
  options?: RequestInit
): Promise<any> {
  const token = localStorage.getItem("access_token");

  const headers: any = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }

  const response = await fetch(GATEWAY_BASE_URL + path, {
    ...options,
    headers: {
      ...headers,
      ...(options && options.headers),
    },
  });

  if (response.status === 401) {
    localStorage.removeItem("access_token");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "API error");
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}
