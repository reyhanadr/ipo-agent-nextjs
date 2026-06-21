import { useQuery } from "@tanstack/react-query";
import { getSectorStats } from "../api/analytics.service";
import { ANALYTICS_KEYS } from "./analytics-keys";

export function useSectorStats(minCount = 2) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.sectors(minCount),
    queryFn: () => getSectorStats(minCount),
    staleTime: 5 * 60_000,
    retry: 2,
    refetchOnWindowFocus: false,
  });
}
