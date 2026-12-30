export const API_URL = 
import.meta.env.VITE_API_URL || "http://localhost:3333/api";

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include", // envia o cookie HttpOnly automaticamente
  });

  if (!res.ok) {
    const error = await res
      .json()
      .catch(() => ({ error: "Erro na requisição" }));
    throw new Error(error.error || `Erro ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}