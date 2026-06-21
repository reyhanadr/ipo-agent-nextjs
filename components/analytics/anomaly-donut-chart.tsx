"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { AlertTriangle, AlertCircle } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { useAnomalyPatterns } from "@/lib/hooks/use-anomaly-patterns";
import { CHART_COLORS } from "@/lib/utils/chart-tokens";
import { formatNumber } from "@/lib/utils/chart-formatters";
import { ChartErrorBoundary } from "./chart-error-boundary";
import { ChartSkeleton } from "./chart-skeleton";
import { ChartCustomTooltip } from "./shared/chart-custom-tooltip";

export function AnomalyDonutChart() {
  const { t } = useTranslation();
  const router = useRouter();

  const { data, isLoading, isError, refetch } = useAnomalyPatterns();

  const handleSliceClick = (category: string) => {
    router.push(`/dashboard?anomaly_category=${encodeURIComponent(category)}`);
  };

  const categories = data?.by_category ?? [];
  const hasData = categories.length > 0;
  const totalAnomalies = data?.total_anomalies ?? 0;
  const highSeverityDocs = data?.documents_with_high_severity ?? 0;

  if (isLoading) return <ChartSkeleton />;

  // Mapped category data for Recharts, including colors and translated names
  const chartData = categories.map((item) => {
    const key = item.category as keyof typeof CHART_COLORS.anomaly;
    const color = CHART_COLORS.anomaly[key] || CHART_COLORS.muted;
    const translationKey = item.category as keyof typeof t.analytics.anomaly.categoryLabels;
    const label = t.analytics.anomaly.categoryLabels[translationKey] || item.category;

    return {
      name: label,
      value: item.count,
      category: item.category,
      color,
    };
  });

  return (
    <div className="bg-card border border-border/40 rounded-xl p-5 select-none h-full flex flex-col justify-between">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4.5 w-4.5 text-secondary" />
          <h3 className="text-sm font-bold text-foreground">
            {t.analytics.anomaly.title}
          </h3>
        </div>
      </div>

      <ChartErrorBoundary onRetry={refetch}>
        <div className="flex-1 min-h-[300px] flex flex-col lg:flex-row items-center gap-6">
          {hasData ? (
            <>
              {/* Donut Chart Portion */}
              <div className="relative w-full max-w-[200px] h-[200px] flex-shrink-0 mx-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip
                      content={
                        <ChartCustomTooltip
                          valueFormatter={(v) => formatNumber(v, 0)}
                        />
                      }
                    />
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          className="cursor-pointer transition-opacity hover:opacity-85"
                          onClick={() => handleSliceClick(entry.category)}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                {/* Center text representing the total */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="font-mono text-2xl font-bold text-foreground">
                    {totalAnomalies}
                  </span>
                  <span className="text-[9px] text-muted-foreground uppercase font-semibold text-center tracking-wider px-2">
                    {t.analytics.anomaly.totalLabel}
                  </span>
                </div>
              </div>

              {/* Legend List */}
              <div className="flex-1 w-full space-y-2.5">
                {chartData.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleSliceClick(item.category)}
                    className="flex items-center justify-between w-full p-2.5 rounded-lg border border-border/20 hover:bg-muted/30 transition-all text-left group"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-xs text-foreground font-medium group-hover:text-secondary transition-colors">
                        {item.name}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-foreground ml-2">
                      {item.value}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center w-full h-[300px] border border-dashed border-border rounded-lg text-center p-4">
              <p className="text-sm text-muted-foreground">{t.analytics.chart.noData}</p>
            </div>
          )}
        </div>
      </ChartErrorBoundary>

      <div className="mt-4 text-[10px] text-muted-foreground flex items-center gap-1.5 bg-destructive/5 text-destructive border border-destructive/10 px-3 py-2 rounded-lg">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>
          {t.analytics.anomaly.highSeverityLabel.replace("{n}", String(highSeverityDocs))}
        </span>
      </div>
    </div>
  );
}
