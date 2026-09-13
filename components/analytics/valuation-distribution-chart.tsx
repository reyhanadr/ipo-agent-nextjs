"use client";

import React, { useState } from "react";
import { ComposedChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { TrendingUp, Info } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { useValuationBenchmarks } from "@/lib/hooks/use-valuation-benchmarks";
import { CHART_COLORS, CHART_GRID_PROPS } from "@/lib/utils/chart-tokens";
import { formatNumber, formatMultiplier } from "@/lib/utils/chart-formatters";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChartErrorBoundary } from "./chart-error-boundary";
import { ChartSkeleton } from "./chart-skeleton";

type MetricType = "per" | "pbv" | "der";

export function ValuationDistributionChart() {
  const { t } = useTranslation();
  const [metric, setMetric] = useState<MetricType>("per");

  const { data, isLoading, isError, refetch } = useValuationBenchmarks();

  const handleMetricChange = (val: string | null) => {
    if (val === "per" || val === "pbv" || val === "der") {
      setMetric(val);
    }
  };

  const benchmark = data?.[metric];
  const sampleSize = data?.sample_size ?? 0;

  const hasData =
    benchmark &&
    benchmark.min !== null &&
    benchmark.max !== null &&
    benchmark.p25 !== null &&
    benchmark.p50 !== null &&
    benchmark.p75 !== null;

  if (isLoading) return <ChartSkeleton />;

  // Prepare simulated box plot data for Recharts
  // We model it using floating bars:
  // 1. Whisker (min to max) - thin line
  // 2. Box (p25 to p75) - thicker bar
  const chartData = hasData
    ? [
        {
          name: metric.toUpperCase(),
          whisker: [benchmark.min, benchmark.max],
          box: [benchmark.p25, benchmark.p75],
          min: benchmark.min,
          max: benchmark.max,
          p25: benchmark.p25,
          p50: benchmark.p50,
          p75: benchmark.p75,
          avg: benchmark.avg,
        },
      ]
    : [];

  const formatter = metric === "der" ? (v: number | null | undefined) => v == null ? "—" : `${formatNumber(v, 2)}%` : formatMultiplier;

  return (
    <div className="bg-card border border-border/40 rounded-xl p-5 select-none h-full flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4.5 w-4.5 text-secondary" />
          <h3 className="text-sm font-bold text-foreground">
            {t.analytics.valuation.title}
          </h3>
        </div>
        <Tabs value={metric} onValueChange={handleMetricChange}>
          <TabsList className="h-8">
            <TabsTrigger value="per">PER</TabsTrigger>
            <TabsTrigger value="pbv">PBV</TabsTrigger>
            <TabsTrigger value="der">DER</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <ChartErrorBoundary onRetry={refetch}>
        <div className="flex-1 min-h-[220px] flex flex-col justify-center">
          {hasData ? (
            <>
              <ResponsiveContainer width="100%" height={120}>
                <ComposedChart
                  layout="vertical"
                  data={chartData}
                  margin={{ top: 10, right: 20, left: 10, bottom: 10 }}
                >
                  <CartesianGrid {...CHART_GRID_PROPS} horizontal={false} />
                  <XAxis
                    type="number"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    domain={["auto", "auto"]}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    width={40}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const item = payload[0].payload;
                      return (
                        <div className="bg-card border border-border p-3 rounded-lg shadow-sm text-xs font-mono tabular-nums select-none space-y-1">
                          <p className="font-sans font-bold text-foreground mb-1.5">{item.name}</p>
                          <div className="flex justify-between gap-6">
                            <span className="text-muted-foreground">Min:</span>
                            <span className="font-bold text-foreground">{formatter(item.min)}</span>
                          </div>
                          <div className="flex justify-between gap-6">
                            <span className="text-muted-foreground">P25:</span>
                            <span className="font-bold text-foreground">{formatter(item.p25)}</span>
                          </div>
                          <div className="flex justify-between gap-6">
                            <span className="text-muted-foreground">Median:</span>
                            <span className="font-bold text-foreground text-secondary">{formatter(item.p50)}</span>
                          </div>
                          <div className="flex justify-between gap-6 border-b border-border/40 pb-1">
                            <span className="text-muted-foreground">P75:</span>
                            <span className="font-bold text-foreground">{formatter(item.p75)}</span>
                          </div>
                          <div className="flex justify-between gap-6 pt-1">
                            <span className="text-muted-foreground">Max:</span>
                            <span className="font-bold text-foreground">{formatter(item.max)}</span>
                          </div>
                          <div className="flex justify-between gap-6 text-accent">
                            <span>Average:</span>
                            <span className="font-bold">{formatter(item.avg)}</span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  {/* Whisker: Min to Max */}
                  <Bar
                    dataKey="whisker"
                    fill="hsl(var(--muted-foreground))"
                    opacity={0.5}
                    barSize={2}
                  />
                  {/* Box: P25 to P75 */}
                  <Bar
                    dataKey="box"
                    fill={CHART_COLORS.secondary}
                    barSize={20}
                    radius={2}
                  />
                </ComposedChart>
              </ResponsiveContainer>

              {/* Stats Legend Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 border-t border-border/40 pt-4 mt-2">
                <div className="flex flex-col">
                  <span className="text-[10px] text-muted-foreground font-semibold uppercase">Min</span>
                  <span className="text-sm font-mono font-bold text-foreground">{formatter(benchmark.min)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-muted-foreground font-semibold uppercase">{t.analytics.valuation.p25Label}</span>
                  <span className="text-sm font-mono font-bold text-foreground">{formatter(benchmark.p25)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-secondary font-semibold uppercase">{t.analytics.valuation.medianLabel}</span>
                  <span className="text-sm font-mono font-bold text-secondary">{formatter(benchmark.p50)}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-muted-foreground font-semibold uppercase">{t.analytics.valuation.p75Label}</span>
                  <span className="text-sm font-mono font-bold text-foreground">{formatter(benchmark.p75)}</span>
                </div>
                <div className="flex flex-col col-span-2 sm:col-span-1">
                  <span className="text-[10px] text-muted-foreground font-semibold uppercase">Max</span>
                  <span className="text-sm font-mono font-bold text-foreground">{formatter(benchmark.max)}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-[220px] border border-dashed border-border rounded-lg text-center p-4">
              <p className="text-sm text-muted-foreground">{t.analytics.chart.noData}</p>
            </div>
          )}
        </div>
      </ChartErrorBoundary>
      <div className="mt-4 text-[10px] text-muted-foreground flex items-center gap-1.5 bg-muted/20 px-3 py-2 rounded-lg">
        <Info className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        <span>
          {t.analytics.valuation.sampleSize.replace("{n}", String(sampleSize))}
        </span>
      </div>
    </div>
  );
}
