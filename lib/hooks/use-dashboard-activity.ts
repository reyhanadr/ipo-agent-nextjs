import { useQuery } from "@tanstack/react-query";
import { getDashboardActivity } from "../api/dashboard.service";
import { DASHBOARD_KEYS } from "./dashboard-keys";
import { useDashboardContext } from "@/components/dashboard/dashboard-provider";

export function useDashboardActivity(limit?: number) {
  const { isFallback } = useDashboardContext();

  return useQuery({
    queryKey: DASHBOARD_KEYS.activity(),
    queryFn: () => getDashboardActivity(limit),
    staleTime: 60000,
    refetchOnWindowFocus: false,
    refetchInterval: isFallback ? 30000 : false,
  });
}

