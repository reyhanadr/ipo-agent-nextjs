import React from "react";

export function TableSkeleton() {
  return (
    <div className="w-full divide-y divide-border/20 border-t border-border/20">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="grid grid-cols-12 items-center gap-4 py-4 px-6 animate-pulse"
        >
          <div className="col-span-3 h-4 bg-muted rounded w-3/4" />
          <div className="col-span-2 h-4 bg-muted rounded w-2/3" />
          <div className="col-span-1.5 h-6 bg-muted rounded-full w-20" />
          <div className="col-span-1.5 h-6 bg-muted rounded-full w-20" />
          <div className="col-span-2 h-4 bg-muted rounded w-full" />
          <div className="col-span-1 h-4 bg-muted rounded w-1/2 mx-auto" />
          <div className="col-span-1 h-4 bg-muted rounded w-16 ml-auto" />
        </div>
      ))}
    </div>
  );
}
