"use client";

import React, { createContext, useContext } from "react";
import { useDashboardStream } from "@/lib/hooks/use-dashboard-stream";
import { useTranslation } from "@/lib/stores/language.store";
import { cn } from "@/lib/utils";
import { Radio } from "lucide-react";

interface DashboardContextType {
  isStreaming: boolean;
  isFallback: boolean;
  error: string | null;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

export function useDashboardContext() {
  const context = useContext(DashboardContext);
  if (!context) {
    // Return safe default if called outside provider
    return { isStreaming: false, isFallback: false, error: null };
  }
  return context;
}

interface DashboardProviderProps {
  children: React.ReactNode;
}

export function DashboardProvider({ children }: DashboardProviderProps) {
  const { t } = useTranslation();
  const streamState = useDashboardStream();

  return (
    <DashboardContext.Provider value={streamState}>
      <div className="relative min-h-full">
        {/* Stream Status Indicator at Top Right */}
        <div className="absolute top-0 right-0 z-10 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/40 bg-card/60 backdrop-blur-xs text-[10px] font-medium animate-fade-in select-none">
          <span className="relative flex h-2 w-2">
            <span
              className={cn(
                "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                streamState.isFallback
                  ? "bg-amber-400"
                  : streamState.isStreaming
                  ? "bg-emerald-400"
                  : "bg-destructive"
              )}
            />
            <span
              className={cn(
                "relative inline-flex rounded-full h-2 w-2",
                streamState.isFallback
                  ? "bg-amber-500"
                  : streamState.isStreaming
                  ? "bg-emerald-500"
                  : "bg-destructive"
              )}
            />
          </span>
          <span className="text-muted-foreground">
            {streamState.isFallback
              ? t.mainDashboard?.sse?.fallback || "Polling active"
              : streamState.isStreaming
              ? t.mainDashboard?.sse?.connected || "Live Monitoring Active"
              : t.mainDashboard?.sse?.disconnected || "Offline"}
          </span>
        </div>

        {children}
      </div>
    </DashboardContext.Provider>
  );
}
export { DashboardContext };
