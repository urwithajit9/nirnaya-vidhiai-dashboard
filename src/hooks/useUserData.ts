import { useAuth } from "@clerk/clerk-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApiHeaders } from "@/lib/api";
import type { HistoryDetail, HistoryEntry, UserDocument } from "@/types/userData";

// The user id is part of every key, so a second user on the same browser never sees cached data.

export function useHistoryList() {
  const { userId } = useAuth();
  const { apiGet } = useApiHeaders();
  return useQuery({
    queryKey: ["history", userId],
    queryFn: () => apiGet<HistoryEntry[]>("/history"),
    refetchOnMount: "always",
  });
}

export function useHistoryDetail(id: string) {
  const { userId } = useAuth();
  const { apiGet } = useApiHeaders();
  return useQuery({
    queryKey: ["history", userId, id],
    queryFn: () => apiGet<HistoryDetail>(`/history/${id}`),
  });
}

export function useDocuments() {
  const { userId } = useAuth();
  const { apiGet } = useApiHeaders();
  return useQuery({
    queryKey: ["documents", userId],
    queryFn: () => apiGet<UserDocument[]>("/documents"),
  });
}

export function useUploadDocument() {
  const { apiUpload } = useApiHeaders();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("file", file);
      return apiUpload<UserDocument>("/documents", form);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["documents"] }),
  });
}

/** Deletes one item when given an id, otherwise everything of that kind. */
export function useDelete(kind: "history" | "documents") {
  const { apiDelete } = useApiHeaders();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id?: string) => apiDelete(id ? `/${kind}/${id}` : `/${kind}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [kind] }),
  });
}
