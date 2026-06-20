"use client";

import React from "react";
import { ActivityEvent } from "@/lib/api/schemas";
import { useTranslation } from "@/lib/stores/language.store";
import { ActivityProgressBar } from "./activity-progress-bar";
import { RetryJobButton } from "./retry-job-button";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  Clock,
  Loader2,
  Activity,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ActivityEventItemProps {
  event: ActivityEvent;
}

export function ActivityEventItem({ event }: ActivityEventItemProps) {
  const { t, language } = useTranslation();

  const formatRelativeTime = (dateStr: string) => {
    try {
      const past = new Date(dateStr).getTime();
      const now = Date.now();
      const diffSeconds = Math.floor((now - past) / 1000);

      if (diffSeconds < 60) {
        return language === "id" ? "baru saja" : "just now";
      }

      const diffMinutes = Math.floor(diffSeconds / 60);
      if (diffMinutes < 60) {
        return language === "id" ? `${diffMinutes}m lalu` : `${diffMinutes}m ago`;
      }

      const diffHours = Math.floor(diffMinutes / 60);
      if (diffHours < 24) {
        return language === "id" ? `${diffHours}j lalu` : `${diffHours}h ago`;
      }

      const diffDays = Math.floor(diffHours / 24);
      return language === "id" ? `${diffDays}h lalu` : `${diffDays}d ago`;
    } catch {
      return dateStr;
    }
  };

  const getEventConfig = () => {
    switch (event.event_type) {
      case "JOB_CREATED":
        return {
          icon: Clock,
          iconColor: "text-amber-500",
          bgColor: "bg-amber-500/10 border-amber-500/20",
          title: t.mainDashboard?.activity?.eventLabels?.JOB_CREATED || "Job created in queue",
        };
      case "JOB_STARTED":
        return {
          icon: Loader2,
          iconColor: "text-sky-500 animate-spin",
          bgColor: "bg-sky-500/10 border-sky-500/20",
          title: t.mainDashboard?.activity?.eventLabels?.JOB_STARTED || "Analysis started",
        };
      case "PROGRESS_UPDATE":
        return {
          icon: Activity,
          iconColor: "text-sky-500",
          bgColor: "bg-sky-500/10 border-sky-500/20",
          title: t.mainDashboard?.activity?.eventLabels?.PROGRESS_UPDATE || "Extracting data",
        };
      case "JOB_COMPLETED":
        return {
          icon: CheckCircle2,
          iconColor: "text-emerald-500",
          bgColor: "bg-emerald-500/10 border-emerald-500/20",
          title: t.mainDashboard?.activity?.eventLabels?.JOB_COMPLETED || "Analysis completed",
        };
      case "JOB_FAILED":
        return {
          icon: XCircle,
          iconColor: "text-destructive",
          bgColor: "bg-destructive/10 border-destructive/20",
          title: t.mainDashboard?.activity?.eventLabels?.JOB_FAILED || "Analysis failed",
        };
      case "JOB_RETRIED":
        return {
          icon: RotateCcw,
          iconColor: "text-amber-500",
          bgColor: "bg-amber-500/10 border-amber-500/20",
          title: t.mainDashboard?.activity?.eventLabels?.JOB_RETRIED || "Retrying job",
        };
      case "DOCUMENT_UPLOADED":
        return {
          icon: Upload,
          iconColor: "text-purple-500",
          bgColor: "bg-purple-500/10 border-purple-500/20",
          title: t.mainDashboard?.activity?.eventLabels?.DOCUMENT_UPLOADED || "Document uploaded",
        };
      default:
        return {
          icon: Activity,
          iconColor: "text-muted-foreground",
          bgColor: "bg-muted/10 border-muted/20",
          title: "Aktivitas Sistem",
        };
    }
  };

  const config = getEventConfig();
  const Icon = config.icon;

  const formatFileSize = (bytes: number | null | undefined) => {
    if (!bytes) return "";
    const kb = bytes / 1024;
    if (kb < 1024) return `(${kb.toFixed(1)} KB)`;
    const mb = kb / 1024;
    return `(${mb.toFixed(1)} MB)`;
  };

  return (
    <div className="relative pl-6 pb-6 border-l border-border/40 ml-3 last:pb-2">
      {/* Icon Bullet */}
      <div className={cn(
        "absolute -left-[14px] top-0.5 rounded-full p-1.5 border border-background shrink-0",
        config.bgColor
      )}>
        <Icon className={cn("h-3 w-3", config.iconColor)} />
      </div>

      {/* Content */}
      <div className="space-y-1.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <span className="text-xs font-semibold text-foreground leading-tight">
            {config.title}
          </span>
          <span className="text-[10px] text-muted-foreground font-mono">
            {formatRelativeTime(event.timestamp)}
          </span>
        </div>

        {/* Filename / Subtext */}
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          Dokumen: <span className="font-medium text-foreground">{event.filename}</span>
          {event.event_type === "DOCUMENT_UPLOADED" && event.details?.file_size_bytes && (
            <span className="text-[10px] text-muted-foreground/80 ml-1">
              {formatFileSize(event.details.file_size_bytes)}
            </span>
          )}
        </p>

        {/* Dynamic details per event type */}
        {event.event_type === "PROGRESS_UPDATE" &&
          event.details?.progress !== undefined &&
          event.details?.progress !== null && (
            <div className="space-y-1">
              {event.details.stage && (
                <p className="text-[10px] text-muted-foreground italic">
                  Tahap: {event.details.stage}
                </p>
              )}
              <ActivityProgressBar progress={event.details.progress} />
            </div>
          )}

        {event.event_type === "JOB_COMPLETED" && event.details?.decision && (
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="text-[10px] text-muted-foreground">Rekomendasi AI:</span>
            <StatusBadge status={event.details.decision} className="text-[10px] py-0 px-2 h-5 shrink-0" />
            {event.details.confidence !== undefined && event.details.confidence !== null && (
              <span className="text-[10px] font-mono text-muted-foreground">
                ({Math.round(event.details.confidence * 100)}% keyakinan)
              </span>
            )}
          </div>
        )}

        {event.event_type === "JOB_FAILED" && (
          <div className="space-y-2 mt-1">
            {event.details?.error_message && (
              <p className="text-[10px] text-destructive bg-destructive/5 border border-destructive/15 rounded p-2 max-w-md font-mono leading-relaxed">
                {event.details.error_code ? `[${event.details.error_code}] ` : ""}
                {event.details.error_message}
              </p>
            )}
            {event.job_id && <RetryJobButton jobId={event.job_id} />}
          </div>
        )}
      </div>
    </div>
  );
}
