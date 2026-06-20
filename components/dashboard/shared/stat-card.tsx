"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { NumberTicker } from "@/components/ui/number-ticker";

interface StatCardProps {
  title: string;
  value: number | null | undefined;
  icon: React.ComponentType<{ className?: string }>;
  subtext?: React.ReactNode;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
  valuePrefix?: string;
  valueSuffix?: string;
  decimalPlaces?: number;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  subtext,
  isActive = false,
  onClick,
  className,
  valuePrefix = "",
  valueSuffix = "",
  decimalPlaces = 0,
}: StatCardProps) {
  const hasValue = value !== null && value !== undefined;

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative overflow-hidden bg-card border border-border/40 rounded-xl p-6 transition-all duration-200 select-none",
        onClick && "cursor-pointer hover:border-border/80 active:scale-[0.98]",
        isActive && "ring-1.5 ring-secondary border-secondary/50 bg-secondary/5",
        className
      )}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-muted-foreground tracking-tight">
          {title}
        </span>
        <div className={cn(
          "p-2 rounded-lg bg-muted/30 text-muted-foreground group-hover:text-foreground group-hover:bg-muted/50 transition-colors shrink-0",
          isActive && "bg-secondary/10 text-secondary group-hover:bg-secondary/15 group-hover:text-secondary"
        )}>
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <div className="mt-4 flex items-baseline gap-1" aria-live="polite">
        {valuePrefix && (
          <span className="font-heading font-semibold text-muted-foreground text-sm tracking-tight">
            {valuePrefix}
          </span>
        )}
        {hasValue ? (
          <NumberTicker
            value={value}
            decimalPlaces={decimalPlaces}
            className="font-heading font-bold text-3xl tracking-tight text-foreground tabular-nums dark:text-foreground"
          />
        ) : (
          <span className="font-heading font-bold text-3xl tracking-tight text-muted-foreground">
            —
          </span>
        )}
        {valueSuffix && (
          <span className="font-heading font-medium text-muted-foreground text-sm tracking-tight ml-0.5">
            {valueSuffix}
          </span>
        )}
      </div>

      {subtext && <div className="mt-2 text-xs text-muted-foreground">{subtext}</div>}
    </div>
  );
}
