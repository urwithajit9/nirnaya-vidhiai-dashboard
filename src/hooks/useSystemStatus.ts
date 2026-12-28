import { useQuery } from "@tanstack/react-query";
import { useApiHeaders } from "@/lib/api";
import type { SystemStatus } from "@/types/system";

export function useSystemStatus() {
  const { apiGet } = useApiHeaders();
  return useQuery({
    queryKey: ["system-status"],
    queryFn: () => apiGet<SystemStatus>("/system/status"),
    refetchInterval: 60_000,
    retry: 1,
  });
}
