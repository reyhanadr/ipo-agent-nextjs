import React from "react";

export function ActivitySkeleton() {
  return (
    <div className="space-y-6 relative pl-6 border-l border-border/45 ml-3 py-2 animate-pulse">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="relative space-y-2">
          {/* Bullet dot */}
          <div className="absolute -left-[31px] top-1.5 rounded-full h-4 w-4 bg-muted border-4 border-background" />
          <div className="h-3.5 w-32 bg-muted rounded" />
          <div className="h-3 w-48 bg-muted rounded" />
          <div className="h-2 w-12 bg-muted rounded mt-1" />
        </div>
      ))}
    </div>
  );
}
