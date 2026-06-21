import { useQuery } from "@tanstack/react-query";
import { getValuationBenchmarks } from "../api/analytics.service";
import { ANALYTICS_KEYS } from "./analytics-keys";

export function useValuationBenchmarks() {
  return useQuery({
    queryKey: ANALYTICS_KEYS.valuation(),
    queryFn: getValuationBenchmarks,
    staleTime: 5 * 60_000,
    retry: 2,
    refetchOnWindowFocus: false,
  });
}
