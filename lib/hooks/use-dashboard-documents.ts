import { useQuery } from "@tanstack/react-query";
import { getDashboardDocuments } from "../api/dashboard.service";
import { DocTableFilters } from "../api/schemas";
import { DASHBOARD_KEYS } from "./dashboard-keys";
import { useDashboardContext } from "@/components/dashboard/dashboard-provider";

export function useDashboardDocuments(filters: DocTableFilters) {
  const { isFallback } = useDashboardContext();

  return useQuery({
    queryKey: DASHBOARD_KEYS.docs(filters),
    queryFn: () => getDashboardDocuments(filters),
    staleTime: 60000, // 1 minute stale time
    refetchOnWindowFocus: false,
    refetchInterval: isFallback ? 30000 : false,
  });
}

