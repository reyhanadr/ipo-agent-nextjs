export const ANALYTICS_KEYS = {
  all: ["analytics"] as const,
  summary: () => [...ANALYTICS_KEYS.all, "summary"] as const,
  sectors: (minCount: number) => [...ANALYTICS_KEYS.all, "sectors", minCount] as const,
  valuation: () => [...ANALYTICS_KEYS.all, "valuation-benchmarks"] as const,
  anomaly: () => [...ANALYTICS_KEYS.all, "anomaly-patterns"] as const,
  timeline: (params: { interval: string; from?: string; to?: string }) =>
    [...ANALYTICS_KEYS.all, "timeline", params] as const,
  fairness: () => [...ANALYTICS_KEYS.all, "fairness"] as const,
  compare: (ids: string[]) => [...ANALYTICS_KEYS.all, "compare", ids.sort().join(",")] as const,
};
