import { useQuery } from "@tanstack/react-query";
import { getAnalyticsTimeline } from "../api/analytics.service";
import { ANALYTICS_KEYS } from "./analytics-keys";

export interface TimelineParams {
  interval: "day" | "week" | "month";
  from?: string;
  to?: string;
}

export function useAnalyticsTimeline(params: TimelineParams) {
  return useQuery({
    queryKey: ANALYTICS_KEYS.timeline(params),
    queryFn: () => getAnalyticsTimeline(params),
    staleTime: 5 * 60_000,
    retry: 2,
    refetchOnWindowFocus: false,
  });
}
