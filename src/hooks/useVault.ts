import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/clerk-react";
import { getVaultDocuments, uploadDocument, deleteDocument } from "@/services/vaultService";
import type { UploadMode } from "@/types/vault";

export function useVaultDocuments(visibility?: UploadMode) {
  const { getToken } = useAuth();

  return useQuery({
    queryKey: ["vault-documents", visibility],
    queryFn: async () => {
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");
      return getVaultDocuments(token, visibility);
    },
    retry: 1,
  });
}

export function useUploadDocument() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formData: FormData) => {
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");
      return uploadDocument(token, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vault-documents"] });
    },
  });
}

export function useDeleteDocument() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (documentId: string) => {
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");
      return deleteDocument(token, documentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vault-documents"] });
    },
  });
}
