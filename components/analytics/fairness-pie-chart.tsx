"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Scale, Info } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { useFairnessDistribution } from "@/lib/hooks/use-fairness-distribution";
import { useAnalyticsSummary } from "@/lib/hooks/use-analytics-summary";
import { CHART_COLORS } from "@/lib/utils/chart-tokens";
import { formatNumber } from "@/lib/utils/chart-formatters";
import { ChartErrorBoundary } from "./chart-error-boundary";
import { ChartSkeleton } from "./chart-skeleton";
import { ChartCustomTooltip } from "./shared/chart-custom-tooltip";

export function FairnessPieChart() {
  const { t } = useTranslation();
  const router = useRouter();

  const { data, isLoading, isError, refetch } = useFairnessDistribution();
  const { data: summaryData } = useAnalyticsSummary();

  const handleSliceClick = (flag: string) => {
    router.push(`/dashboard?fairness_flag=${encodeURIComponent(flag)}`);
  };

  const distribution = data?.distribution;
  const totalWithData = data?.total_with_data ?? 0;
  const totalDocs = summaryData?.total_documents ?? 0;

  const hasData =
    distribution &&
    (distribution.IN_RANGE > 0 || distribution.BELOW > 0 || distribution.ABOVE > 0);

  if (isLoading) return <ChartSkeleton />;

  // Prepare chart data mapped to categories and translations
  const chartData = hasData
    ? [
        {
          name: t.analytics.fairness.inRange,
          value: distribution.IN_RANGE,
          flag: "IN_RANGE",
          color: CHART_COLORS.fairness.IN_RANGE,
        },
        {
          name: t.analytics.fairness.below,
          value: distribution.BELOW,
          flag: "BELOW",
          color: CHART_COLORS.fairness.BELOW,
        },
        {
          name: t.analytics.fairness.above,
          value: distribution.ABOVE,
          flag: "ABOVE",
          color: CHART_COLORS.fairness.ABOVE,
        },
      ].filter((item) => item.value > 0)
    : [];

  return (
    <div className="bg-card border border-border/40 rounded-xl p-5 select-none h-full flex flex-col justify-between">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <Scale className="h-4.5 w-4.5 text-secondary" />
          <h3 className="text-sm font-bold text-foreground">
            {t.analytics.fairness.title}
          </h3>
        </div>
      </div>

      <ChartErrorBoundary onRetry={refetch}>
        <div className="flex-1 min-h-[300px] flex flex-col lg:flex-row items-center gap-6">
          {hasData ? (
            <>
              {/* Pie Chart Portion */}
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
                      outerRadius={80}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          className="cursor-pointer transition-opacity hover:opacity-85"
                          onClick={() => handleSliceClick(entry.flag)}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend List */}
              <div className="flex-1 w-full space-y-2.5">
                {chartData.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleSliceClick(item.flag)}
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

      <div className="mt-4 text-[10px] text-muted-foreground flex items-center gap-1.5 bg-muted/20 px-3 py-2 rounded-lg">
        <Info className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        <span>
          {t.analytics.fairness.totalWithData
            .replace("{n}", String(totalWithData))
            .replace("{m}", String(totalDocs))}
        </span>
      </div>
    </div>
  );
}
