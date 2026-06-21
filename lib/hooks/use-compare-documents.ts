import { useQuery } from "@tanstack/react-query";
import { getCompareDocuments } from "../api/analytics.service";
import { ANALYTICS_KEYS } from "./analytics-keys";

export function useCompareDocuments(ids: string[]) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.compare(ids),
    queryFn: () => getCompareDocuments(ids),
    enabled: ids.length >= 2 && ids.length <= 5,
    staleTime: 5 * 60_000,
    retry: 2,
    refetchOnWindowFocus: false,
  });
}
