"use client";

import React from "react";
import { useTranslation } from "@/lib/stores/language.store";
import { useAnalyticsSummary } from "@/lib/hooks/use-analytics-summary";
import { AnalyticsProvider } from "./analytics-provider";
import { MetricCards } from "./metric-cards";
import { SectorBarChart } from "./sector-bar-chart";
import { TimelineAreaChart } from "./timeline-area-chart";
import { ValuationDistributionChart } from "./valuation-distribution-chart";
import { AnomalyDonutChart } from "./anomaly-donut-chart";
import { FairnessPieChart } from "./fairness-pie-chart";
import { AnalyticsEmptyBanner } from "./shared/analytics-empty-banner";
import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AnalyticsPanel() {
  const { t } = useTranslation();
  const { data: summary, isLoading, isError, refetch } = useAnalyticsSummary();

  return (
    <AnalyticsProvider>
      <div className="space-y-8 select-none">
        {/* Page Header */}
        <div className="flex flex-col gap-1.5 border-b border-border/40 pb-5">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t.analytics.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t.analytics.description}
          </p>
        </div>

        {/* Dynamic Loading/Error/Data Rendering */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
            <Loader2 className="h-8 w-8 text-secondary animate-spin" />
            <span className="text-xs text-muted-foreground">
              {t.analytics.chart.loading}
            </span>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4 text-center">
            <div className="p-3 rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-foreground">
              Gagal memuat ringkasan data analitik
            </p>
            <Button size="sm" onClick={() => refetch()}>
              {t.analytics.chart.retry}
            </Button>
          </div>
        ) : (summary?.total_documents ?? 0) < 2 ? (
          <AnalyticsEmptyBanner />
        ) : (
          <div className="space-y-6">
            {/* Row 1: Summary Metric Cards */}
            <MetricCards summary={summary!} />

            {/* Row 2: Sectors & Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              <SectorBarChart />
              <TimelineAreaChart />
            </div>

            {/* Row 3: Valuation Distribution & Anomalies */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              <ValuationDistributionChart />
              <AnomalyDonutChart />
            </div>

            {/* Row 4: Fairness Opinion */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              <FairnessPieChart />
            </div>
          </div>
        )}
      </div>
    </AnalyticsProvider>
  );
}
export { AnalyticsPanel as default };
