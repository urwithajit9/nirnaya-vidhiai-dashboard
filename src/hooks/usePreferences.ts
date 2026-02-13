import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/clerk-react";
import { getPreferences, updatePreferences } from "@/services/preferenceService";
import type { UserPreferences } from "@/types/preferences";

const DEFAULT_PREFS: UserPreferences = {
  theme: "dark",
  notifications_enabled: true,
  language: "en",
  system_alerts: true,
  response_length: "medium",
  tone: "formal",
};

export function usePreferences() {
  const { getToken } = useAuth();

  return useQuery({
    queryKey: ["user-preferences"],
    queryFn: async () => {
      const token = await getToken();
      if (!token) return DEFAULT_PREFS;
      try {
        return await getPreferences(token);
      } catch {
        return DEFAULT_PREFS;
      }
    },
  });
}

export function useUpdatePreferences() {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (prefs: Partial<UserPreferences>) => {
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");
      return updatePreferences(token, prefs);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["user-preferences"], data);
    },
  });
}
