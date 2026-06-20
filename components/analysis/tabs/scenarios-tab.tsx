"use client";

import React from "react";
import { useScenarios } from "@/lib/hooks/use-scenarios";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyEntity } from "@/components/shared/empty-entity";
import { Loader2, TrendingDown, TrendingUp, HelpCircle, Activity } from "lucide-react";

interface ScenariosTabProps {
  documentId: string;
}

export function ScenariosTab({ documentId }: ScenariosTabProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useScenarios(documentId);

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
        <p className="text-xs text-red-500 font-mono">Gagal memuat skenario proyeksi.</p>
        <Button size="sm" onClick={() => refetch()}>{t.common.retry}</Button>
      </div>
    );
  }

  const scenarios = data?.scenarios || [];

  if (scenarios.length === 0) {
    return (
      <EmptyEntity
        title="Proyeksi Skenario Kosong"
        message="Tidak ditemukan simulasi proyeksi skenario bisnis dalam dokumen prospektus."
      />
    );
  }

  // Get color styles for each scenario kind
  const getScenarioConfig = (kind: string) => {
    switch (kind) {
      case "WORST":
        return {
          title: t.dashboard?.scenarios?.worst || "Skenario Terburuk (Worst)",
          colorClass: "bg-red-500/10 border-red-500/25 text-red-700 dark:text-red-400",
          icon: <TrendingDown className="h-4 w-4 text-red-500" />,
        };
      case "MODERATE":
        return {
          title: t.dashboard?.scenarios?.moderate || "Skenario Moderat (Moderate)",
          colorClass: "bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-400",
          icon: <Activity className="h-4 w-4 text-amber-500" />,
        };
      case "BEST":
        return {
          title: t.dashboard?.scenarios?.best || "Skenario Terbaik (Best)",
          colorClass: "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400",
          icon: <TrendingUp className="h-4 w-4 text-emerald-500" />,
        };
      default:
        return {
          title: kind,
          colorClass: "bg-muted/10 border-border text-foreground",
          icon: <HelpCircle className="h-4 w-4 text-muted-foreground" />,
        };
    }
  };

  return (
    <div className="space-y-6">
      
      {scenarios.map((sc) => {
        const config = getScenarioConfig(sc.kind || "");
        return (
          <Card key={sc.id} className="border-border/40 bg-card/65 backdrop-blur-sm shadow-sm overflow-hidden">
            
            {/* Header with Title and Icon */}
            <CardHeader className={`px-5 py-3 border-b ${config.colorClass}`}>
              <CardTitle className="text-xs font-bold flex items-center justify-between">
                <span className="flex items-center gap-2">
                  {config.icon}
                  {config.title}
                </span>
                <span className="text-[9px] uppercase tracking-widest font-mono">SCENARIO</span>
              </CardTitle>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              
              {/* Narrative Description */}
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-wider block">
                  {t.dashboard?.scenarios?.narrative || "Narasi Proyeksi"}
                </span>
                <p className="text-xs text-foreground/90 leading-relaxed font-sans font-medium">
                  {sc.narrative || "Detail narasi tidak tersedia."}
                </p>
              </div>

              {/* Grid for Key Drivers and Basis of assumptions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-border/10">
                
                {/* Key Drivers */}
                <div className="space-y-2">
                  <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-wider block">
                    {t.dashboard?.scenarios?.drivers || "Pemicu Utama (Key Drivers)"}
                  </span>
                  {sc.key_drivers && Object.keys(sc.key_drivers).length > 0 ? (
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      {Object.entries(sc.key_drivers).map(([key, val]) => (
                        <div key={key} className="flex flex-col p-2 rounded-lg border border-border/20 bg-muted/10 font-mono">
                          <span className="text-muted-foreground capitalize text-[9px] truncate">{key.replace("_", " ")}</span>
                          <span className="font-bold text-primary truncate pt-0.5">{val as string}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">Tidak ada pemicu tercatat.</p>
                  )}
                </div>

                {/* Basis of assumptions */}
                <div className="space-y-1 bg-muted/10 border border-border/20 p-3.5 rounded-xl">
                  <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-wider block">
                    {t.dashboard?.scenarios?.basis || "Asumsi Dasar (Basis)"}
                  </span>
                  <p className="text-xs text-foreground/80 leading-relaxed font-sans pt-1">
                    {sc.basis || "Asumsi dasar tidak tersedia."}
                  </p>
                </div>

              </div>

            </CardContent>
          </Card>
        );
      })}

    </div>
  );
}
