"use client";

import React from "react";
import { useTranslation } from "@/lib/stores/language.store";
import { useCompareStore } from "@/lib/stores/compare.store";
import { Button } from "@/components/ui/button";
import { BarChart3, X } from "lucide-react";

export function CompareFloatingBar() {
  const { t } = useTranslation();
  const { selectedIds, openModal, clearSelection } = useCompareStore();

  const count = selectedIds.length;
  if (count < 2) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-card/95 border border-border/80 shadow-xl px-5 py-3 rounded-full flex items-center gap-5 animate-in slide-in-from-bottom-5 duration-200 select-none">
      <div className="flex items-center gap-2">
        <div className="p-1 rounded-full bg-secondary/15 text-secondary">
          <BarChart3 className="h-4 w-4" />
        </div>
        <span className="text-xs font-semibold text-foreground">
          {t.analytics.compare.floatingBarLabel.replace("{n}", String(count))}
        </span>
      </div>

      <div className="h-4 w-px bg-border/80" />

      <div className="flex items-center gap-2">
        <Button
          size="sm"
          className="h-8 rounded-full text-xs font-semibold px-4"
          onClick={openModal}
        >
          {t.analytics.compare.compareBtn}
        </Button>
        <button
          onClick={clearSelection}
          className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          aria-label={t.common.cancel}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
