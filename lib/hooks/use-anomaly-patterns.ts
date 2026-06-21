import { useQuery } from "@tanstack/react-query";
import { getAnomalyPatterns } from "../api/analytics.service";
import { ANALYTICS_KEYS } from "./analytics-keys";

export function useAnomalyPatterns() {
  return useQuery({
    queryKey: ANALYTICS_KEYS.anomaly(),
    queryFn: getAnomalyPatterns,
    staleTime: 5 * 60_000,
    retry: 2,
    refetchOnWindowFocus: false,
  });
}
