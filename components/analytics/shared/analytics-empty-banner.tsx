"use client";

import React from "react";
import { BarChart3 } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";

export function AnalyticsEmptyBanner() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] border border-dashed border-border rounded-2xl bg-card p-8 text-center max-w-2xl mx-auto space-y-6 my-12">
      <div className="p-4 rounded-full bg-secondary/10 text-secondary">
        <BarChart3 className="h-10 w-10" />
      </div>
      <div className="space-y-2">
        <h3 className="text-lg font-bold text-foreground">
          {t.analytics.title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {t.analytics.emptyBanner}
        </p>
      </div>
    </div>
  );
}
