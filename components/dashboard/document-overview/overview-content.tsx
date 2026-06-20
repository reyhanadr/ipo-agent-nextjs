"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useDocumentOverview } from "@/lib/hooks/use-document-overview";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfidenceMeter } from "@/components/shared/confidence-meter";
import { ExportButton } from "./export-button";
import { useTranslation } from "@/lib/stores/language.store";
import { AlertCircle, Clock, Loader2, Landmark, TrendingUp, ShieldAlert, Award } from "lucide-react";

interface OverviewContentProps {
  docId: string;
}

export function OverviewContent({ docId }: OverviewContentProps) {
  const { t, language } = useTranslation();
  const { data: overview, isLoading, isError, error } = useDocumentOverview(docId);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-secondary" />
        <span className="text-xs">{t.common?.loading || "Memuat ringkasan..."}</span>
      </div>
    );
  }

  if (isError || !overview) {
    return (
      <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg text-xs leading-relaxed">
        <div className="flex items-center gap-2 font-semibold mb-1">
          <AlertCircle className="h-4 w-4" />
          <span>Gagal memuat ringkasan dokumen</span>
        </div>
        <p className="text-destructive/80">{(error as any)?.message || "Terjadi kesalahan koneksi."}</p>
      </div>
    );
  }

  const formatCurrency = (val: number | null | undefined) => {
    if (val === null || val === undefined) return "—";
    return new Intl.NumberFormat(language === "id" ? "id-ID" : "en-US", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatNumber = (val: number | null | undefined) => {
    if (val === null || val === undefined) return "—";
    return new Intl.NumberFormat(language === "id" ? "id-ID" : "en-US").format(val);
  };

  const formatRatio = (val: number | null | undefined) => {
    if (val === null || val === undefined) return "—";
    return `${val.toFixed(2)}x`;
  };

  const formatProcessingTime = (seconds: number | null | undefined) => {
    if (seconds === null || seconds === undefined) return "—";
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const company = overview.company;
  const ipo = overview.ipo;
  const valuation = overview.valuation;
  const recommendation = overview.recommendation;
  const anomalies = overview.top_anomalies || [];

  return (
    <div className="space-y-6">
      {/* Document Header Info */}
      <div className="border-b border-border/40 pb-4">
        <h3 className="font-heading font-bold text-lg text-foreground truncate" title={overview.filename}>
          {overview.filename}
        </h3>
        <p className="text-xs text-muted-foreground mt-0.5 font-medium">
          Status: <span className="text-foreground">{overview.status}</span>
        </p>
      </div>

      {/* AI Decision Card */}
      {recommendation?.decision ? (
        <div className="bg-muted/30 border border-border/40 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-4.5 w-4.5 text-secondary" />
              <span className="text-xs font-semibold text-foreground">
                {t.mainDashboard?.overview?.decision || "Keputusan AI"}
              </span>
            </div>
            <StatusBadge status={recommendation.decision} />
          </div>

          {recommendation.confidence !== null && recommendation.confidence !== undefined && (
            <div className="space-y-1">
              <ConfidenceMeter score={recommendation.confidence} showText={false} />
              <div className="flex justify-between items-center text-[10px] text-muted-foreground font-mono">
                <span>{t.mainDashboard?.overview?.confidence || "Confidence Score"}</span>
                <span className="font-bold text-foreground">{Math.round(recommendation.confidence * 100)}%</span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-muted/15 border border-border/20 rounded-xl p-4 text-center text-xs text-muted-foreground">
          Analisis keputusan AI belum siap atau gagal diekstraksi.
        </div>
      )}

      {/* Grid: Company & IPO Details */}
      <div className="grid grid-cols-2 gap-4">
        {/* Company Profile */}
        <div className="bg-card border border-border/40 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground pb-2 border-b border-border/20">
            <Landmark className="h-4 w-4 text-muted-foreground/80" />
            <span>{t.mainDashboard?.overview?.company || "Perusahaan"}</span>
          </div>
          <div className="space-y-2">
            <div>
              <span className="text-[10px] text-muted-foreground block">Nama Emiten</span>
              <span className="text-xs font-semibold text-foreground leading-tight block">
                {company?.name || "—"}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground block">Sektor Industri</span>
              <span className="text-xs font-medium text-foreground leading-tight block">
                {company?.sector || "—"}
              </span>
            </div>
          </div>
        </div>

        {/* IPO Details */}
        <div className="bg-card border border-border/40 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground pb-2 border-b border-border/20">
            <TrendingUp className="h-4 w-4 text-muted-foreground/80" />
            <span>IPO Details</span>
          </div>
          <div className="space-y-2">
            <div>
              <span className="text-[10px] text-muted-foreground block">Harga Penawaran</span>
              <span className="text-xs font-semibold text-foreground font-mono">
                {formatCurrency(ipo?.offering_price)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground block">Saham Ditawarkan</span>
              <span className="text-xs font-medium text-foreground font-mono">
                {formatNumber(ipo?.shares_offered)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Valuation Metrics */}
      <div className="bg-card border border-border/40 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground pb-2 border-b border-border/20">
          <TrendingUp className="h-4 w-4 text-muted-foreground/80" />
          <span>Valuation & Metrics</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <span className="text-[10px] text-muted-foreground block">PER Ratio</span>
            <span className="text-xs font-semibold text-foreground font-mono">
              {formatRatio(valuation?.per)}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground block">PBV Ratio</span>
            <span className="text-xs font-semibold text-foreground font-mono">
              {formatRatio(valuation?.pbv)}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground block">Market Cap</span>
            <span className="text-xs font-semibold text-foreground font-mono truncate block" title={formatCurrency(valuation?.market_cap)}>
              {formatCurrency(valuation?.market_cap)}
            </span>
          </div>
        </div>
      </div>

      {/* Top Anomalies */}
      <div className="bg-card border border-border/40 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground pb-2 border-b border-border/20">
          <ShieldAlert className="h-4 w-4 text-muted-foreground/80" />
          <span>{t.mainDashboard?.overview?.topAnomalies || "Ketidakkonsistenan Utama"}</span>
        </div>
        {anomalies.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {anomalies.map((anom, idx) => (
              <span
                key={idx}
                className={cn(
                  "inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-semibold border",
                  anom.severity === "CRITICAL" || anom.severity === "HIGH"
                    ? "bg-destructive/10 border-destructive/25 text-destructive"
                    : "bg-amber-500/10 border-amber-500/25 text-amber-500"
                )}
              >
                {anom.category} ({anom.severity})
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic">
            Tidak ditemukan anomali atau bendera merah.
          </p>
        )}
      </div>

      {/* Bottom Processing Details & Export Button */}
      <div className="pt-4 border-t border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Processing time */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
          <Clock className="h-3.5 w-3.5" />
          <span>
            Time: {formatProcessingTime(overview.processing?.seconds)}
          </span>
        </div>

        {/* Export Buttons */}
        {overview.status === "COMPLETED" && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground">Export:</span>
            <ExportButton docId={docId} />
          </div>
        )}
      </div>
    </div>
  );
}
