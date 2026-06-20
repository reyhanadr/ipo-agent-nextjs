import React from "react";
import { cn } from "@/lib/utils";

interface ConfidenceMeterProps {
  score: number; // 0 to 100 or 0 to 1
  className?: string;
  showText?: boolean;
}

export function ConfidenceMeter({ score, className, showText = true }: ConfidenceMeterProps) {
  // Normalize score to 0-100 range if it is between 0 and 1
  const value = score <= 1 && score > 0 ? Math.round(score * 100) : Math.round(score);
  const safeValue = Math.min(Math.max(value, 0), 100);

  let colorClass = "bg-red-500";
  let bgWrapperClass = "bg-red-500/10";
  let textClass = "text-red-500";
  let label = "Rendah";

  if (safeValue >= 80) {
    colorClass = "bg-emerald-500";
    bgWrapperClass = "bg-emerald-500/10";
    textClass = "text-emerald-600";
    label = "Tinggi";
  } else if (safeValue >= 50) {
    colorClass = "bg-amber-500";
    bgWrapperClass = "bg-amber-500/10";
    textClass = "text-amber-600";
    label = "Sedang";
  }

  return (
    <div className={cn("space-y-1.5 w-full", className)}>
      {showText && (
        <div className="flex justify-between items-center text-xs">
          <span className="text-muted-foreground font-medium flex items-center gap-1">
            Tingkat Kepercayaan: 
            <span className={cn("font-semibold", textClass)}>{label}</span>
          </span>
          <span className="font-mono font-bold text-foreground">{safeValue}%</span>
        </div>
      )}
      <div className={cn("h-2 w-full rounded-full overflow-hidden", bgWrapperClass)}>
        <div
          className={cn("h-full rounded-full transition-all duration-500 ease-out", colorClass)}
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}
