import type { UserPreferences } from "@/types/preferences";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

async function authedFetch<T>(path: string, token: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}/api/v1${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`Server error (${res.status}).`);
  return res.json();
}

export async function getPreferences(token: string): Promise<UserPreferences> {
  return authedFetch<UserPreferences>("/preferences", token);
}

export async function updatePreferences(token: string, prefs: Partial<UserPreferences>): Promise<UserPreferences> {
  return authedFetch<UserPreferences>("/preferences", token, {
    method: "PUT",
    body: JSON.stringify(prefs),
  });
}
