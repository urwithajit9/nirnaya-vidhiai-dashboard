import { useAuth } from "@clerk/clerk-react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

async function throwIfFailed(res: Response) {
  if (res.ok) return;
  if (res.status === 401) throw new Error("Authentication required. Please sign in.");
  const body = await res.json().catch(() => null);
  // Validation errors arrive as a list of messages.
  if (Array.isArray(body)) throw new Error(body.join(" "));
  throw new Error(body?.detail ?? `Server error (${res.status}). Please try again.`);
}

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
    await throwIfFailed(res);
    return res.json();
  };

  const apiPost = async <T>(path: string, body: unknown): Promise<T> => {
    const res = await fetch(`${BASE_URL}/api/v1${path}`, {
      method: "POST",
      headers: await getHeaders(),
      body: JSON.stringify(body),
    });
    await throwIfFailed(res);
    return res.json();
  };

  const apiUpload = async <T>(path: string, formData: FormData): Promise<T> => {
    const token = await getToken();
    const res = await fetch(`${BASE_URL}/api/v1${path}`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    await throwIfFailed(res);
    return res.json();
  };

  const apiDelete = async (path: string): Promise<void> => {
    const res = await fetch(`${BASE_URL}/api/v1${path}`, { method: "DELETE", headers: await getHeaders() });
    await throwIfFailed(res);
  };

  return { apiGet, apiPost, apiUpload, apiDelete };
}
