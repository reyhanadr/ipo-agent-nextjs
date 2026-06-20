"use client";

import React from "react";
import { useDashboardActivity } from "@/lib/hooks/use-dashboard-activity";
import { ActivityEventItem } from "./activity-event-item";
import { ActivitySkeleton } from "./activity-skeleton";
import { ActivityEmpty } from "./activity-empty";
import { useTranslation } from "@/lib/stores/language.store";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, RefreshCw, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ActivityFeed() {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useDashboardActivity(25);

  const events = data?.events || [];

  return (
    <div className="flex flex-col h-full bg-card border border-border/40 rounded-xl p-6 min-h-[400px]">
      {/* Feed Header */}
      <div className="flex items-center justify-between pb-4 border-b border-border/40 mb-5">
        <div className="flex items-center gap-2">
          <Activity className="h-4.5 w-4.5 text-secondary shrink-0" />
          <h3 className="font-heading font-bold text-sm tracking-tight text-foreground">
            {t.mainDashboard?.activity?.title || "Log Aktivitas Pipeline"}
          </h3>
        </div>
        <span className="text-[10px] text-muted-foreground font-mono font-medium">
          {events.length} events
        </span>
      </div>

      {/* Feed Content */}
      <div className="flex-1 overflow-y-auto max-h-[360px] pr-2">
        {isLoading ? (
          <ActivitySkeleton />
        ) : isError ? (
          <div className="flex flex-col items-center justify-center text-center p-6 text-destructive h-full min-h-[220px]">
            <AlertTriangle className="h-7 w-7 text-destructive mb-3" />
            <h4 className="font-heading font-semibold text-xs mb-1">
              {t.mainDashboard?.activity?.errorMsg || "Gagal memuat log aktivitas."}
            </h4>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="border-destructive/20 text-destructive hover:bg-destructive/10 text-xs mt-3 shrink-0 gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t.mainDashboard?.activity?.retry || "Coba Lagi"}</span>
            </Button>
          </div>
        ) : events.length === 0 ? (
          <ActivityEmpty />
        ) : (
          <div className="relative">
            <AnimatePresence initial={false}>
              {events.map((event, idx) => {
                const uniqueKey = event.id || `${event.event_type}-${event.timestamp}-${idx}`;
                return (
                  <motion.div
                    key={uniqueKey}
                    initial={{ opacity: 0, y: -20, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30, opacity: { duration: 0.2 } }}
                    className="overflow-hidden"
                  >
                    <ActivityEventItem event={event} />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
