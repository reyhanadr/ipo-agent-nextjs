import React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle, Clock, Loader2 } from "lucide-react";

export type StatusType =
  | "SUBSCRIBE"
  | "COMPLETED"
  | "DONE"
  | "CAUTIOUS"
  | "RUNNING"
  | "AVOID"
  | "FAILED"
  | "QUEUED"
  | "PARSING"
  | "PROCESSING"
  | "IDLE";

interface StatusBadgeProps {
  status: StatusType | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalizedStatus = status.toUpperCase();

  let icon = <Clock className="h-3.5 w-3.5" />;
  let colorClass = "bg-secondary/15 text-secondary border-secondary/20";

  switch (normalizedStatus) {
    case "SUBSCRIBE":
    case "COMPLETED":
    case "DONE":
      icon = <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />;
      colorClass = "bg-accent/15 text-accent border-accent/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
      break;
    case "CAUTIOUS":
      icon = <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />;
      colorClass = "bg-amber-500/15 text-amber-500 border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
      break;
    case "RUNNING":
    case "PARSING":
    case "PROCESSING":
      icon = <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500" />;
      colorClass = "bg-amber-500/15 text-amber-500 border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
      break;
    case "AVOID":
    case "FAILED":
      icon = <XCircle className="h-3.5 w-3.5 text-red-500" />;
      colorClass = "bg-destructive/15 text-destructive border-destructive/20 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
      break;
    case "QUEUED":
      icon = <Clock className="h-3.5 w-3.5 text-sky-500" />;
      colorClass = "bg-secondary/15 text-secondary border-secondary/20 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/20";
      break;
    default:
      icon = <Clock className="h-3.5 w-3.5" />;
      colorClass = "bg-muted/15 text-muted-foreground border-muted";
      break;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors",
        colorClass,
        className
      )}
    >
      {icon}
      <span>{normalizedStatus}</span>
    </span>
  );
}
