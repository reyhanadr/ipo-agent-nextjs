"use client";

import React from "react";
import { Lock, BarChart3 } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";

export function AnalyticsSummaryMini() {
  const { t } = useTranslation();

  return (
    <div className="relative overflow-hidden bg-card border border-border/40 rounded-xl p-6 h-full min-h-[400px] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-border/40">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4.5 w-4.5 text-muted-foreground shrink-0" />
          <h3 className="font-heading font-bold text-sm tracking-tight text-foreground">
            Analytics Summary
          </h3>
        </div>
        <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-muted border border-border/20 text-muted-foreground font-mono font-medium">
          <Lock className="h-2.5 w-2.5" />
          Phase 6 Preview
        </span>
      </div>

      {/* SVG Static skeleton chart */}
      <div className="flex-1 flex flex-col justify-center py-6">
        <div className="relative h-32 w-full flex items-end justify-between px-4 gap-2">
          {/* Skeleton bars */}
          <div className="w-full bg-muted/20 rounded-t h-[60%] transition-colors hover:bg-muted/30" />
          <div className="w-full bg-muted/25 rounded-t h-[85%] transition-colors hover:bg-muted/30" />
          <div className="w-full bg-muted/15 rounded-t h-[40%] transition-colors hover:bg-muted/30" />
          <div className="w-full bg-muted/30 rounded-t h-[70%] transition-colors hover:bg-muted/30" />
          <div className="w-full bg-muted/20 rounded-t h-[95%] transition-colors hover:bg-muted/30" />
          <div className="w-full bg-muted/10 rounded-t h-[20%] transition-colors hover:bg-muted/30" />
          <div className="w-full bg-muted/25 rounded-t h-[55%] transition-colors hover:bg-muted/30" />

          {/* Grid lines */}
          <div className="absolute inset-x-0 bottom-0 h-px bg-border/20" />
          <div className="absolute inset-x-0 top-1/3 h-px border-t border-dashed border-border/10" />
          <div className="absolute inset-x-0 top-2/3 h-px border-t border-dashed border-border/10" />
        </div>
        <div className="flex justify-between px-4 text-[9px] text-muted-foreground/60 font-mono mt-2">
          <span>Tech</span>
          <span>Fin</span>
          <span>Health</span>
          <span>Energy</span>
          <span>Indus</span>
          <span>Cons</span>
          <span>Basic</span>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border/40 mt-auto">
        <div className="bg-muted/5 border border-border/20 rounded-lg p-3 text-center">
          <span className="text-[10px] text-muted-foreground block font-medium">Avg PER</span>
          <span className="font-heading font-bold text-sm text-muted-foreground/60 mt-1 block">N/A</span>
        </div>
        <div className="bg-muted/5 border border-border/20 rounded-lg p-3 text-center">
          <span className="text-[10px] text-muted-foreground block font-medium">Avg PBV</span>
          <span className="font-heading font-bold text-sm text-muted-foreground/60 mt-1 block">N/A</span>
        </div>
        <div className="bg-muted/5 border border-border/20 rounded-lg p-3 text-center">
          <span className="text-[10px] text-muted-foreground block font-medium">Top Sector</span>
          <span className="font-heading font-bold text-sm text-muted-foreground/60 mt-1 block truncate">—</span>
        </div>
      </div>
    </div>
  );
}
