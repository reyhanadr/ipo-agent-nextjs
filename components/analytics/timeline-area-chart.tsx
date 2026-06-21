"use client";

import React, { useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Calendar } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { useAnalyticsTimeline } from "@/lib/hooks/use-analytics-timeline";
import { CHART_COLORS, CHART_GRID_PROPS } from "@/lib/utils/chart-tokens";
import { formatNumber } from "@/lib/utils/chart-formatters";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DateRangeInput } from "./shared/date-range-input";
import { ChartErrorBoundary } from "./chart-error-boundary";
import { ChartSkeleton } from "./chart-skeleton";
import { ChartCustomTooltip } from "./shared/chart-custom-tooltip";

export function TimelineAreaChart() {
  const { t } = useTranslation();
  const [interval, setInterval] = useState<"day" | "week" | "month">("month");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });

  const { data, isLoading, isError, refetch } = useAnalyticsTimeline({
    interval,
    from: dateRange.from || undefined,
    to: dateRange.to || undefined,
  });

  const handleIntervalChange = (val: string | null) => {
    if (val === "day" || val === "week" || val === "month") {
      setInterval(val);
    }
  };

  const handleDateChange = (from: string, to: string) => {
    setDateRange({ from, to });
  };

  const seriesData = data?.series ?? [];
  const hasData = seriesData.length > 0;

  if (isLoading) return <ChartSkeleton />;

  return (
    <div className="bg-card border border-border/40 rounded-xl p-5 select-none h-full flex flex-col justify-between">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <Calendar className="h-4.5 w-4.5 text-secondary" />
          <h3 className="text-sm font-bold text-foreground">
            {t.analytics.timeline.title}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Tabs value={interval} onValueChange={handleIntervalChange}>
            <TabsList className="h-8">
              <TabsTrigger value="day">
                {t.analytics.timeline.intervalDay}
              </TabsTrigger>
              <TabsTrigger value="week">
                {t.analytics.timeline.intervalWeek}
              </TabsTrigger>
              <TabsTrigger value="month">
                {t.analytics.timeline.intervalMonth}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <DateRangeInput
            from={dateRange.from}
            to={dateRange.to}
            onChange={handleDateChange}
          />
        </div>
      </div>

      <ChartErrorBoundary onRetry={refetch}>
        <div className="flex-1 min-h-[300px]">
          {hasData ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart
                data={seriesData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.secondary} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={CHART_COLORS.secondary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid {...CHART_GRID_PROPS} vertical={false} />
                <XAxis
                  dataKey="period"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                  dx={-5}
                />
                <Tooltip
                  content={
                    <ChartCustomTooltip
                      valueFormatter={(v) => formatNumber(v, 0)}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name={t.analytics.summary.totalDocs}
                  stroke={CHART_COLORS.secondary}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorCount)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] border border-dashed border-border rounded-lg text-center p-4">
              <p className="text-sm text-muted-foreground">{t.analytics.chart.noData}</p>
            </div>
          )}
        </div>
      </ChartErrorBoundary>
    </div>
  );
}
