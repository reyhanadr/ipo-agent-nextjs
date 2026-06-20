"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useDashboardStats } from "@/lib/hooks/use-dashboard-stats";
import { useDashboardParams } from "@/lib/hooks/use-dashboard-params";
import { StatCard } from "../shared/stat-card";
import { StatsSkeleton } from "./stats-skeleton";
import { StaleDataBadge } from "../shared/stale-data-badge";
import { useTranslation } from "@/lib/stores/language.store";
import {
  Files,
  CheckCircle2,
  Activity,
  XCircle,
  TrendingUp,
  Percent,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function StatsSection() {
  const { t } = useTranslation();
  const { data: stats, isLoading, isError, refetch } = useDashboardStats();
  const [filters, setFilters] = useDashboardParams();

  if (isLoading) {
    return <StatsSkeleton />;
  }

  if (isError) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div>
            <h4 className="font-semibold text-sm">
              {t.mainDashboard?.table?.errorMsg || "Gagal memuat statistik."}
            </h4>
            <p className="text-xs text-destructive/80 mt-1">
              Silakan periksa koneksi internet Anda atau coba kembali beberapa saat lagi.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="border-destructive/25 text-destructive hover:bg-destructive/10 shrink-0 gap-1.5"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{t.mainDashboard?.stats?.tryAgain || "Coba Lagi"}</span>
        </Button>
      </div>
    );
  }

  const handleCardClick = (cardType: "total" | "completed" | "processing" | "failed" | "buy") => {
    if (cardType === "total") {
      setFilters({ status: undefined, decision: undefined });
    } else if (cardType === "completed") {
      setFilters({ status: "COMPLETED", decision: undefined });
    } else if (cardType === "processing") {
      setFilters({ status: "PROCESSING", decision: undefined });
    } else if (cardType === "failed") {
      setFilters({ status: "FAILED", decision: undefined });
    } else if (cardType === "buy") {
      setFilters({ status: undefined, decision: "SUBSCRIBE" });
    }
  };

  const isTotalActive = !filters.status && !filters.decision;
  const isCompletedActive = filters.status === "COMPLETED";
  const isProcessingActive = filters.status === "PROCESSING";
  const isFailedActive = filters.status === "FAILED";
  const isBuyActive = filters.decision === "SUBSCRIBE";

  // Calculate Failure Rate warnings
  const failureRate = stats?.failure_rate_pct ?? 0;
  const showFailureWarning = failureRate >= 5;
  const isCriticalFailure = failureRate >= 10;

  const failureSubtext = showFailureWarning ? (
    <span className={isCriticalFailure ? "text-destructive font-semibold" : "text-amber-500 font-semibold"}>
      {failureRate.toFixed(1)}% {t.mainDashboard?.stats?.failureRateWarning || "Tingkat kegagalan tinggi"}
    </span>
  ) : (
    <span>{failureRate.toFixed(1)}% {t.mainDashboard?.stats?.failed || "kegagalan"}</span>
  );

  return (
    <div className="space-y-4">
      {/* Top Header with Stale Info */}
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold text-sm tracking-tight text-muted-foreground/80">
          {t.mainDashboard?.title || "Command Center"} Overview
        </h3>
        {stats?.last_refreshed && (
          <StaleDataBadge lastRefreshed={stats.last_refreshed} />
        )}
      </div>

      {/* Grid of 6 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Total Documents */}
        <StatCard
          title={t.mainDashboard?.stats?.totalDocs || "Total Documents"}
          value={stats?.total_documents}
          icon={Files}
          isActive={isTotalActive}
          onClick={() => handleCardClick("total")}
          subtext="Semua dokumen terunggah"
        />

        {/* Completed */}
        <StatCard
          title={t.mainDashboard?.stats?.completed || "Completed"}
          value={stats?.done_count}
          icon={CheckCircle2}
          isActive={isCompletedActive}
          onClick={() => handleCardClick("completed")}
          subtext="Proses analisis sukses"
          className={cn(isCompletedActive && "ring-1.5 ring-emerald-500/50 bg-emerald-500/5 border-emerald-500/20 text-emerald-500")}
        />

        {/* Processing */}
        <StatCard
          title={t.mainDashboard?.stats?.processing || "Processing"}
          value={stats?.processing_count}
          icon={Activity}
          isActive={isProcessingActive}
          onClick={() => handleCardClick("processing")}
          subtext="Sedang dianalisis AI"
          className={cn(isProcessingActive && "ring-1.5 ring-sky-500/50 bg-sky-500/5 border-sky-500/20 text-sky-500")}
        />

        {/* Failed */}
        <StatCard
          title={t.mainDashboard?.stats?.failed || "Failed"}
          value={stats?.failed_count}
          icon={XCircle}
          isActive={isFailedActive}
          onClick={() => handleCardClick("failed")}
          subtext={failureSubtext}
          className={cn(isFailedActive && "ring-1.5 ring-destructive/50 bg-destructive/5 border-destructive/20 text-destructive")}
        />

        {/* Avg Confidence */}
        <StatCard
          title={t.mainDashboard?.stats?.avgConfidence || "Avg Confidence"}
          value={stats?.avg_confidence ? stats.avg_confidence * 100 : null}
          icon={TrendingUp}
          valueSuffix="%"
          decimalPlaces={1}
          subtext="Akurasi grounding AI"
        />

        {/* BUY Ratio */}
        <StatCard
          title={t.mainDashboard?.stats?.buyRatio || "BUY Ratio"}
          value={
            stats?.total_documents && stats.buy_count
              ? (stats.buy_count / stats.total_documents) * 100
              : null
          }
          icon={Percent}
          isActive={isBuyActive}
          onClick={() => handleCardClick("buy")}
          valueSuffix="%"
          decimalPlaces={1}
          subtext={`${stats?.buy_count || 0} rekomendasi SUBSCRIBE`}
        />
      </div>
    </div>
  );
}
