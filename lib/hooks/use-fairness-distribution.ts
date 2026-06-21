import { useQuery } from "@tanstack/react-query";
import { getFairnessDistribution } from "../api/analytics.service";
import { ANALYTICS_KEYS } from "./analytics-keys";

export function useFairnessDistribution() {
  return useQuery({
    queryKey: ANALYTICS_KEYS.fairness(),
    queryFn: getFairnessDistribution,
    staleTime: 5 * 60_000,
    retry: 2,
    refetchOnWindowFocus: false,
  });
}
