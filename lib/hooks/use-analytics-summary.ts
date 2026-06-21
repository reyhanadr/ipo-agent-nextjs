import { useQuery } from "@tanstack/react-query";
import { getAnalyticsSummary } from "../api/analytics.service";
import { ANALYTICS_KEYS } from "./analytics-keys";

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: ANALYTICS_KEYS.summary(),
    queryFn: getAnalyticsSummary,
    staleTime: 5 * 60_000,
    retry: 2,
    refetchOnWindowFocus: false,
  });
}
