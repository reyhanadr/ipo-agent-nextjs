"use client";

import React from "react";
import { useAnomalies } from "@/lib/hooks/use-anomalies";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { SourcePageChip } from "@/components/shared/source-page-chip";
import { Loader2, ShieldAlert, AlertTriangle, AlertCircle, Info } from "lucide-react";

interface AnomaliesTabProps {
  documentId: string;
}

export function AnomaliesTab({ documentId }: AnomaliesTabProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useAnomalies(documentId);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-secondary mr-2" />
        <span className="text-xs text-muted-foreground font-mono">{t.common.loading}</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-xs text-red-500 font-mono">Gagal memuat temuan anomali.</p>
        <Button size="sm" onClick={() => refetch()}>{t.common.retry}</Button>
      </div>
    );
  }

  const anomalies = data?.anomalies || [];

  if (anomalies.length === 0) {
    return (
      <EmptyEntity
        title="Tidak Ada Temuan Red Flag"
        message="Bagus! Tidak ditemukan anomali perdata, kontradiksi finansial, atau bendera merah hukum dalam dokumen prospektus ini."
        icon={<ShieldAlert className="h-6 w-6 text-emerald-500" />}
      />
    );
  }

  const getSeverityConfig = (severity: string) => {
    switch (severity.toUpperCase()) {
      case "CRITICAL":
        return {
          colorClass: "border-red-500/30 bg-red-500/5 text-red-700 dark:text-red-400",
          badgeColor: "bg-red-500 text-white border-red-500/20",
          icon: <ShieldAlert className="h-5 w-5 text-red-500 shrink-0" />,
        };
      case "HIGH":
        return {
          colorClass: "border-orange-500/30 bg-orange-500/5 text-orange-700 dark:text-orange-400",
          badgeColor: "bg-orange-500 text-white border-orange-500/20",
          icon: <AlertTriangle className="h-5 w-5 text-orange-500 shrink-0" />,
        };
      case "MEDIUM":
        return {
          colorClass: "border-amber-500/30 bg-amber-500/5 text-amber-700 dark:text-amber-400",
          badgeColor: "bg-amber-500 text-amber-900 border-amber-500/20",
          icon: <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />,
        };
      case "LOW":
        return {
          colorClass: "border-sky-500/30 bg-sky-500/5 text-sky-700 dark:text-sky-400",
          badgeColor: "bg-sky-500 text-white border-sky-500/20",
          icon: <Info className="h-5 w-5 text-sky-500 shrink-0" />,
        };
      default:
        return {
          colorClass: "border-border bg-muted/10 text-muted-foreground",
          badgeColor: "bg-muted text-muted-foreground",
          icon: <Info className="h-5 w-5 text-muted-foreground shrink-0" />,
        };
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="flex items-center gap-2 mb-2">
        <ShieldAlert className="h-5 w-5 text-red-500" />
        <h3 className="text-sm font-bold text-foreground">
          {t.dashboard?.anomalies?.title || "Temuan Red Flag & Risiko Dokumen"}
        </h3>
        <Badge variant="outline" className="ml-2 font-mono text-[10px] text-red-500 border-red-500/20 bg-red-500/5">
          {anomalies.length} Temuan Risiko
        </Badge>
      </div>

      <div className="space-y-4">
        {anomalies.map((an) => {
          const config = getSeverityConfig(an.severity || "");
          return (
            <Card key={an.id} className={`border-l-4 backdrop-blur-sm shadow-sm transition-all hover:scale-[1.005] ${config.colorClass}`}>
              <CardContent className="p-5 flex gap-4">
                
                {config.icon}

                <div className="space-y-3 flex-1">
                  
                  {/* Category and Severity Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/10 pb-2">
                    <span className="text-[10px] uppercase font-bold text-primary font-mono tracking-wider">
                      {an.category ? an.category.replace("_", " ") : "RISIKO LAINNYA"}
                    </span>
                    <Badge className={`text-[9px] font-bold font-mono px-2 py-0.5 ${config.badgeColor}`}>
                      {an.severity || "LOW"}
                    </Badge>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-foreground/90 leading-relaxed font-sans">
                    {an.description}
                  </p>

                  {/* Supporting Grounding Citations */}
                  {an.evidence_ref && Object.keys(an.evidence_ref).length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-border/5">
                      <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">
                        Konteks Halaman Prospektus:
                      </span>
                      <div className="flex flex-col gap-2">
                        {Object.entries(an.evidence_ref).map(([field, pages]) => (
                          <div key={field} className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                            <span className="text-muted-foreground capitalize">{field.replace("_", " ")}:</span>
                            {(pages as number[]).map((p, idx) => (
                              <SourcePageChip key={idx} page={p} />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>

              </CardContent>
            </Card>
          );
        })}
      </div>

    </div>
  );
}
