"use client";

import React from "react";
import { CHART_TOOLTIP_STYLE } from "@/lib/utils/chart-tokens";

interface TooltipPayloadItem {
  name: string;
  value: any;
  color?: string;
  payload?: any;
}

interface ChartCustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  valueFormatter?: (value: any) => string;
}

export function ChartCustomTooltip({
  active,
  payload,
  label,
  valueFormatter,
}: ChartCustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div
      style={CHART_TOOLTIP_STYLE}
      className="p-3 shadow-sm select-none"
    >
      {label && <p className="text-xs font-semibold text-muted-foreground mb-1.5">{label}</p>}
      <div className="space-y-1">
        {payload.map((item, index) => (
          <div key={index} className="flex items-center gap-4 justify-between text-xs">
            <div className="flex items-center gap-1.5">
              {item.color && (
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
              )}
              <span className="text-foreground">{item.name}</span>
            </div>
            <span className="font-mono font-bold text-foreground">
              {valueFormatter ? valueFormatter(item.value) : item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
