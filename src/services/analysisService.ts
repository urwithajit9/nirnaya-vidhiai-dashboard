import type { HistoryItem } from "@/types/analysis";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

async function authedFetch<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API_BASE}/api/v1${path}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (res.status === 401) throw new Error("Authentication required.");
  if (!res.ok) throw new Error(`Server error (${res.status}).`);
  return res.json();
}

export async function getAnalysisHistory(token: string): Promise<HistoryItem[]> {
  return authedFetch<HistoryItem[]>("/analysis/history", token);
}
