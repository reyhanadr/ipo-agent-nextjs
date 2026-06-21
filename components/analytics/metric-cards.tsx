"use client";

import React from "react";
import { FileText, Award, TrendingUp, AlertTriangle } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { AnalyticsSummary } from "@/lib/api/schemas";
import { NumberTicker } from "@/components/ui/number-ticker";
import { formatMultiplier, formatPercent } from "@/lib/utils/chart-formatters";

interface MetricCardsProps {
  summary: AnalyticsSummary;
}

export function MetricCards({ summary }: MetricCardsProps) {
  const { t } = useTranslation();

  const buyCount = summary.buy_count ?? 0;
  const noBuyCount = summary.no_buy_count ?? 0;

  // Most common anomaly category key translation lookup
  const anomalyKey = summary.most_common_anomaly as keyof typeof t.analytics.anomaly.categoryLabels;
  const anomalyLabel = t.analytics.anomaly.categoryLabels[anomalyKey] || summary.most_common_anomaly || "—";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 select-none">
      {/* Card 1: Total Documents */}
      <div className="bg-card border border-border/40 rounded-xl p-5 transition-all hover:border-border/80">
        <div className="flex justify-between items-start">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {t.analytics.summary.totalDocs}
          </span>
          <div className="p-1.5 rounded-lg bg-muted/40 text-muted-foreground">
            <FileText className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline gap-1">
          <NumberTicker
            value={summary.total_documents}
            className="font-mono text-3xl font-bold text-foreground"
          />
        </div>
        <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1.5">
          <span className="text-accent font-medium">{buyCount} SUBSCRIBE</span>
          <span>•</span>
          <span className="text-destructive font-medium">{noBuyCount} AVOID</span>
        </div>
      </div>

      {/* Card 2: Average PER & PBV */}
      <div className="bg-card border border-border/40 rounded-xl p-5 transition-all hover:border-border/80">
        <div className="flex justify-between items-start">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {t.analytics.summary.avgPer} / PBV
          </span>
          <div className="p-1.5 rounded-lg bg-muted/40 text-muted-foreground">
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline gap-1.5">
          <span className="font-mono text-3xl font-bold text-foreground">
            {formatMultiplier(summary.avg_per)}
          </span>
          <span className="text-xs text-muted-foreground font-mono">PER</span>
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          Avg PBV: <span className="font-mono font-medium text-foreground">{formatMultiplier(summary.avg_pbv)}</span>
        </div>
      </div>

      {/* Card 3: AI Confidence Score */}
      <div className="bg-card border border-border/40 rounded-xl p-5 transition-all hover:border-border/80">
        <div className="flex justify-between items-start">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {t.analytics.summary.avgConfidence}
          </span>
          <div className="p-1.5 rounded-lg bg-muted/40 text-muted-foreground">
            <Award className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline gap-0.5">
          {summary.avg_confidence !== null && summary.avg_confidence !== undefined ? (
            <>
              <NumberTicker
                value={summary.avg_confidence * 100}
                decimalPlaces={1}
                className="font-mono text-3xl font-bold text-foreground"
              />
              <span className="font-mono text-xl font-bold text-foreground">%</span>
            </>
          ) : (
            <span className="text-3xl font-bold text-muted-foreground">—</span>
          )}
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          {t.analytics.summary.failureRate}:{" "}
          <span className="font-mono text-destructive font-medium">
            {formatPercent(summary.failure_rate_pct)}
          </span>
        </div>
      </div>

      {/* Card 4: Anomaly Insight */}
      <div className="bg-card border border-border/40 rounded-xl p-5 transition-all hover:border-border/80">
        <div className="flex justify-between items-start">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {t.analytics.summary.mostCommonAnomaly}
          </span>
          <div className="p-1.5 rounded-lg bg-muted/40 text-muted-foreground">
            <AlertTriangle className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-4 truncate">
          <span className="text-lg font-bold text-foreground" title={anomalyLabel}>
            {anomalyLabel}
          </span>
        </div>
        <div className="mt-3 text-xs text-muted-foreground truncate">
          {t.analytics.summary.topSectors}:{" "}
          <span className="font-medium text-foreground">
            {summary.top_sectors && summary.top_sectors.length > 0
              ? summary.top_sectors.join(", ")
              : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
