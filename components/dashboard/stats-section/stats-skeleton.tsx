import React from "react";

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="bg-card border border-border/40 rounded-xl p-6 space-y-4 animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="h-3 w-24 bg-muted rounded" />
            <div className="h-8 w-8 bg-muted rounded-lg" />
          </div>
          <div className="h-8 w-16 bg-muted rounded mt-2" />
          <div className="h-3 w-32 bg-muted rounded mt-2" />
        </div>
      ))}
    </div>
  );
}
