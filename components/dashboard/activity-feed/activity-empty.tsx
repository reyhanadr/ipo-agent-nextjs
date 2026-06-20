"use client";

import React from "react";
import { Activity } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";

export function ActivityEmpty() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center text-center p-8 border border-dashed border-border/40 rounded-xl bg-muted/5 min-h-[220px]">
      <div className="p-3 rounded-full bg-muted/20 border border-border/40 text-muted-foreground mb-3">
        <Activity className="h-5 w-5" />
      </div>
      <h4 className="font-heading font-semibold text-sm text-foreground mb-1">
        {t.mainDashboard?.activity?.emptyTitle || "Tidak Ada Aktivitas"}
      </h4>
      <p className="text-xs text-muted-foreground max-w-[240px] leading-relaxed">
        {t.mainDashboard?.activity?.emptyDesc ||
          "Belum ada aktivitas ekstraksi atau parsing yang tercatat."}
      </p>
    </div>
  );
}
