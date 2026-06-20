"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { cn } from "@/lib/utils";

interface StaleDataBadgeProps {
  lastRefreshed: string | null | undefined;
  className?: string;
}

export function StaleDataBadge({ lastRefreshed, className }: StaleDataBadgeProps) {
  const { t } = useTranslation();
  const [isStale, setIsStale] = useState(false);
  const [minutesAgo, setMinutesAgo] = useState(0);

  useEffect(() => {
    if (!lastRefreshed) {
      setIsStale(false);
      return;
    }

    const checkStale = () => {
      const refreshedTime = new Date(lastRefreshed).getTime();
      const now = new Date().getTime();
      const diffMs = now - refreshedTime;
      const diffMins = Math.floor(diffMs / 60000);
      
      setMinutesAgo(diffMins);
      setIsStale(diffMins >= 15);
    };

    checkStale();
    const interval = setInterval(checkStale, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [lastRefreshed]);

  if (!lastRefreshed || !isStale) return null;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-amber-500/20 bg-amber-500/10 text-[10px] font-medium text-amber-500 animate-fade-in",
        className
      )}
      role="alert"
    >
      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
      <span>
        {t.mainDashboard?.stats?.staleWarningText || "Data mungkin belum terkini"} ({minutesAgo}m)
      </span>
    </div>
  );
}
