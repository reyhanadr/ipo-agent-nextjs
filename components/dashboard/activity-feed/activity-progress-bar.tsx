import React from "react";

interface ActivityProgressBarProps {
  progress: number;
}

export function ActivityProgressBar({ progress }: ActivityProgressBarProps) {
  const percent = Math.min(Math.max(progress, 0), 100);
  return (
    <div className="space-y-1 w-full max-w-[220px] mt-1.5">
      <div className="flex justify-between items-center text-[10px] text-muted-foreground">
        <span>Progress</span>
        <span className="font-mono font-bold text-foreground">{percent}%</span>
      </div>
      <div className="h-1.5 w-full bg-muted/40 rounded-full overflow-hidden">
        <div
          className="h-full bg-secondary rounded-full transition-all duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
