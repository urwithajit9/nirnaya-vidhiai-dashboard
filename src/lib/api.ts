import { useAuth } from "@clerk/clerk-react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export function useApiHeaders() {
  const { getToken } = useAuth();

  const getHeaders = async (): Promise<HeadersInit> => {
    const token = await getToken();
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const apiGet = async <T>(path: string): Promise<T> => {
    const res = await fetch(`${BASE_URL}/api/v1${path}`, { headers: await getHeaders() });
    if (res.status === 401) throw new Error("Authentication required. Please sign in.");
    if (res.status === 403) throw new Error("Access denied. You don't have permission.");
    if (!res.ok) throw new Error(`Server error (${res.status}). Please try again.`);
    return res.json();
  };

  const apiPost = async <T>(path: string, body: unknown): Promise<T> => {
    const res = await fetch(`${BASE_URL}/api/v1${path}`, {
      method: "POST",
      headers: await getHeaders(),
      body: JSON.stringify(body),
    });
    if (res.status === 401) throw new Error("Authentication required. Please sign in.");
    if (res.status === 403) throw new Error("Access denied. You don't have permission.");
    if (!res.ok) throw new Error(`Server error (${res.status}). Please try again.`);
    return res.json();
  };

  const apiUpload = async <T>(path: string, formData: FormData): Promise<T> => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/api/v1${path}`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (res.status === 401) throw new Error("Authentication required. Please sign in.");
    if (res.status === 403) throw new Error("Access denied. You don't have permission.");
    if (!res.ok) throw new Error(`Server error (${res.status}). Please try again.`);
    return res.json();
  };

  return { apiGet, apiPost, apiUpload };
}
