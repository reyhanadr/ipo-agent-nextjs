import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "../api/dashboard.service";
import { DASHBOARD_KEYS } from "./dashboard-keys";
import { useDashboardContext } from "@/components/dashboard/dashboard-provider";

export function useDashboardStats() {
  const { isFallback } = useDashboardContext();

  return useQuery({
    queryKey: DASHBOARD_KEYS.stats(),
    queryFn: getDashboardStats,
    staleTime: 60000, // 1 minute stale time
    refetchOnWindowFocus: false,
    refetchInterval: isFallback ? 30000 : false,
  });
}
