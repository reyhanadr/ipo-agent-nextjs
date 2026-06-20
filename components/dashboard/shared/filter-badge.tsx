"use client";

import React from "react";
import { X } from "lucide-react";

interface FilterBadgeProps {
  label: string;
  value: string;
  onRemove: () => void;
}

export function FilterBadge({ label, value, onRemove }: FilterBadgeProps) {
  return (
    <span className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full border border-border/40 bg-muted/30 text-[10px] font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors transition-all duration-150">
      <span className="text-muted-foreground/60">{label}:</span>
      <span className="font-semibold text-foreground">{value}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="p-0.5 rounded-full hover:bg-destructive/15 hover:text-destructive text-muted-foreground/60 transition-colors cursor-pointer"
        type="button"
        aria-label={`Remove filter ${label}`}
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
