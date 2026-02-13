import type { VaultDocument, UploadMode } from "@/types/vault";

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
  if (res.status === 401) throw new Error("Authentication required.");
  if (res.status === 403) throw new Error("Access denied.");
  if (!res.ok) throw new Error(`Server error (${res.status}).`);
  return res.json();
}

export async function getVaultDocuments(token: string, visibility?: UploadMode): Promise<VaultDocument[]> {
  const query = visibility ? `?visibility=${visibility}` : "";
  return authedFetch<VaultDocument[]>(`/vault/documents${query}`, token);
}

export async function uploadDocument(token: string, formData: FormData): Promise<{ document_id: string; task_id: string }> {
  const res = await fetch(`${API_BASE}/api/v1/vault/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) throw new Error(`Upload failed (${res.status}).`);
  return res.json();
}

export async function deleteDocument(token: string, documentId: string): Promise<void> {
  await authedFetch(`/vault/documents/${documentId}`, token, { method: "DELETE" });
}
