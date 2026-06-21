"use client";

import React from "react";
import { Calendar } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";

interface DateRangeInputProps {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
}

export function DateRangeInput({ from, to, onChange }: DateRangeInputProps) {
  const { t } = useTranslation();

  const handleFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value, to);
  };

  const handleToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(from, e.target.value);
  };

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-muted/20 p-2.5 rounded-lg border border-border/40 select-none">
      <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium pr-1">
        <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
        <span>{t.analytics.timeline.dateRangeLabel}</span>
      </div>
      <div className="flex items-center gap-2 flex-1 sm:flex-initial">
        <input
          type="date"
          value={from}
          onChange={handleFromChange}
          className="bg-card border border-border/60 hover:border-border/80 focus:border-secondary focus:ring-1 focus:ring-secondary rounded-md px-2.5 py-1 text-xs text-foreground font-mono focus:outline-none transition-colors w-full sm:w-[140px]"
          aria-label="Start date"
        />
        <span className="text-xs text-muted-foreground font-medium">—</span>
        <input
          type="date"
          value={to}
          onChange={handleToChange}
          className="bg-card border border-border/60 hover:border-border/80 focus:border-secondary focus:ring-1 focus:ring-secondary rounded-md px-2.5 py-1 text-xs text-foreground font-mono focus:outline-none transition-colors w-full sm:w-[140px]"
          aria-label="End date"
        />
      </div>
    </div>
  );
}
