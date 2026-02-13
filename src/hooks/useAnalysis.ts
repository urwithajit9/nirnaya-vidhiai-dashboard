import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/clerk-react";
import { getAnalysisHistory } from "@/services/analysisService";

export function useAnalysisHistory() {
  const { getToken } = useAuth();

  return useQuery({
    queryKey: ["analysis-history"],
    queryFn: async () => {
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");
      return getAnalysisHistory(token);
    },
    retry: 1,
  });
}
