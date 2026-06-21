"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, X, BarChart3, Home } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { useDashboardParams } from "@/lib/hooks/use-dashboard-params";

export function AnalyticsBreadcrumb() {
  const { t } = useTranslation();
  const [filters, setFilters] = useDashboardParams();

  // Check if any analytics drill-down filter is active
  const hasAnalyticsFilters = !!(
    filters.sector ||
    filters.anomaly_category ||
    filters.decision ||
    filters.fairness_flag
  );

  if (!hasAnalyticsFilters) return null;

  const handleClear = () => {
    setFilters({
      sector: undefined,
      anomaly_category: undefined,
      decision: undefined,
      fairness_flag: undefined,
    });
  };

  const activeFilters: string[] = [];
  if (filters.sector) {
    activeFilters.push(`${t.mainDashboard.table.filterSector}: ${filters.sector}`);
  }
  if (filters.anomaly_category) {
    const key = filters.anomaly_category as keyof typeof t.analytics.anomaly.categoryLabels;
    const label = t.analytics.anomaly.categoryLabels[key] || filters.anomaly_category;
    const labelTitle = t.analytics.anomaly.title;
    activeFilters.push(`${labelTitle}: ${label}`);
  }
  if (filters.decision) {
    activeFilters.push(`${t.mainDashboard.table.filterDecision}: ${filters.decision}`);
  }
  if (filters.fairness_flag) {
    activeFilters.push(`${t.mainDashboard.table.filterFairness}: ${filters.fairness_flag}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground bg-muted/20 border border-border/40 p-2.5 rounded-lg select-none mb-4">
      <Link
        href="/analytics"
        className="flex items-center gap-1 hover:text-foreground transition-colors"
      >
        <BarChart3 className="h-3.5 w-3.5" />
        <span>{t.analytics.title}</span>
      </Link>
      <ChevronRight className="h-3 w-3" />
      <span className="flex items-center gap-1 text-foreground font-medium">
        <Home className="h-3.5 w-3.5" />
        <span>{t.mainDashboard.title}</span>
      </span>
      <ChevronRight className="h-3 w-3" />
      <div className="flex flex-wrap items-center gap-1.5">
        {activeFilters.map((filter, index) => (
          <span
            key={index}
            className="flex items-center gap-1 bg-secondary/10 border border-secondary/20 text-secondary-foreground font-mono px-2 py-0.5 rounded text-[10px] uppercase font-semibold"
          >
            {filter}
          </span>
        ))}
        <button
          onClick={handleClear}
          className="flex items-center gap-1 text-muted-foreground hover:text-destructive transition-colors ml-1 p-1 hover:bg-muted/40 rounded"
          aria-label={t.mainDashboard.table.removeFilter}
        >
          <X className="h-3 w-3" />
          <span className="text-[10px] font-semibold">{t.mainDashboard.table.removeFilter}</span>
        </button>
      </div>
    </div>
  );
}
