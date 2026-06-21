import React from "react";

export function ChartSkeleton() {
  return (
    <div className="flex flex-col space-y-4 w-full h-[300px] justify-center p-4 border border-border/40 rounded-xl bg-card animate-pulse">
      <div className="flex justify-between items-center mb-2">
        <div className="h-4 bg-muted rounded w-1/3"></div>
        <div className="h-8 bg-muted rounded w-20"></div>
      </div>
      <div className="flex-1 w-full bg-muted/20 rounded-lg flex items-end justify-between p-4 gap-4">
        <div className="h-[20%] w-[10%] bg-muted/40 rounded-t"></div>
        <div className="h-[40%] w-[10%] bg-muted/40 rounded-t"></div>
        <div className="h-[60%] w-[10%] bg-muted/40 rounded-t"></div>
        <div className="h-[30%] w-[10%] bg-muted/40 rounded-t"></div>
        <div className="h-[80%] w-[10%] bg-muted/40 rounded-t"></div>
        <div className="h-[50%] w-[10%] bg-muted/40 rounded-t"></div>
        <div className="h-[70%] w-[10%] bg-muted/40 rounded-t"></div>
      </div>
    </div>
  );
}
