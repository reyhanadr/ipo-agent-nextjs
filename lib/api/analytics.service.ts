import { fetchEnvelope } from "./client";
import {
  AnalyticsSummary,
  SectorStats,
  ValuationBenchmarks,
  AnomalyPatterns,
  AnalyticsTimeline,
  FairnessDistribution,
  CompareResult,
} from "./schemas";

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  return fetchEnvelope<AnalyticsSummary>("/analytics/summary");
}

export async function getSectorStats(minCount = 2): Promise<SectorStats> {
  return fetchEnvelope<SectorStats>(`/analytics/sectors?min_count=${minCount}`);
}

export async function getValuationBenchmarks(): Promise<ValuationBenchmarks> {
  return fetchEnvelope<ValuationBenchmarks>("/analytics/valuation-benchmarks");
}

export async function getAnomalyPatterns(): Promise<AnomalyPatterns> {
  return fetchEnvelope<AnomalyPatterns>("/analytics/anomaly-patterns");
}

export async function getAnalyticsTimeline(params: {
  interval: "day" | "week" | "month";
  from?: string;
  to?: string;
}): Promise<AnalyticsTimeline> {
  const query = new URLSearchParams({ interval: params.interval });
  if (params.from) query.set("from", params.from);
  if (params.to) query.set("to", params.to);
  return fetchEnvelope<AnalyticsTimeline>(`/analytics/timeline?${query.toString()}`);
}

export async function getFairnessDistribution(): Promise<FairnessDistribution> {
  return fetchEnvelope<FairnessDistribution>("/analytics/fairness");
}

export async function getCompareDocuments(ids: string[]): Promise<CompareResult> {
  return fetchEnvelope<CompareResult>(`/analytics/compare?ids=${ids.join(",")}`);
}
