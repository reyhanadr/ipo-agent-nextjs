"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { BarChart3 } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { useSectorStats } from "@/lib/hooks/use-sector-stats";
import { CHART_COLORS, CHART_GRID_PROPS } from "@/lib/utils/chart-tokens";
import { formatNumber } from "@/lib/utils/chart-formatters";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChartErrorBoundary } from "./chart-error-boundary";
import { ChartSkeleton } from "./chart-skeleton";
import { ChartCustomTooltip } from "./shared/chart-custom-tooltip";

export function SectorBarChart() {
  const { t } = useTranslation();
  const router = useRouter();
  const [minCount, setMinCount] = useState<number>(2);

  const { data, isLoading, isError, refetch } = useSectorStats(minCount);

  const handleMinCountChange = (val: string | null) => {
    if (val) {
      setMinCount(Number(val));
    }
  };

  const handleBarClick = (sectorName: string) => {
    router.push(`/dashboard?sector=${encodeURIComponent(sectorName)}`);
  };

  const sectorData = data?.sectors ?? [];
  const hasData = sectorData.length > 0;

  if (isLoading) return <ChartSkeleton />;

  return (
    <div className="bg-card border border-border/40 rounded-xl p-5 select-none h-full flex flex-col justify-between">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4.5 w-4.5 text-secondary" />
          <h3 className="text-sm font-bold text-foreground">
            {t.analytics.sectors.title}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-medium">
            {t.analytics.sectors.minCountLabel}:
          </span>
          <Select value={String(minCount)} onValueChange={handleMinCountChange}>
            <SelectTrigger className="w-[80px] h-7 text-xs bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2">2</SelectItem>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <ChartErrorBoundary onRetry={refetch}>
        <div className="flex-1 min-h-[300px]">
          {hasData ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={sectorData}
                margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
              >
                <CartesianGrid {...CHART_GRID_PROPS} vertical={false} />
                <XAxis
                  dataKey="sector"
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
                  cursor={{ fill: "hsl(var(--muted))", opacity: 0.15 }}
                />
                <Bar
                  dataKey="count"
                  name={t.analytics.summary.totalDocs}
                  fill={CHART_COLORS.secondary}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={45}
                >
                  {sectorData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      className="cursor-pointer transition-opacity hover:opacity-85"
                      onClick={() => handleBarClick(entry.sector)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[300px] border border-dashed border-border rounded-lg text-center p-4">
              <p className="text-sm text-muted-foreground">{t.analytics.chart.noData}</p>
            </div>
          )}
        </div>
      </ChartErrorBoundary>
      <div className="mt-2 text-[10px] text-muted-foreground text-center">
        {t.analytics.sectors.clickHint}
      </div>
    </div>
  );
}
