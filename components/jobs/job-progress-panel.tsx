"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "@/lib/stores/language.store";
import { JobStatus, JobStage } from "@/lib/api/schemas";
import { Progress, ProgressTrack, ProgressIndicator } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Cpu, AlertTriangle, RefreshCcw, FileWarning, HelpCircle } from "lucide-react";

interface JobProgressPanelProps {
  status: JobStatus;
  stage: JobStage | null | undefined;
  progress: number;
  error?: { code: string; message: string; details?: any } | null;
  onRetry: () => void;
  isRetrying: boolean;
  onRetryDoc?: () => void;
  isRetryingDoc?: boolean;
  streamError?: string | null;
}

export function JobProgressPanel({
  status,
  stage,
  progress,
  error,
  onRetry,
  isRetrying,
  onRetryDoc,
  isRetryingDoc,
  streamError,
}: JobProgressPanelProps) {
  const { t } = useTranslation();

  // Helper untuk memetakan status/stage ke label lokalisasi Indonesia/Inggris
  const getStageInfo = (
    currentStatus: JobStatus,
    currentStage: JobStage | null | undefined,
    currentProgress: number
  ) => {
    if (currentStatus === "FAILED") {
      return {
        label: t.jobs.failed,
        color: "text-red-500 border-red-500/20 bg-red-500/5",
        icon: <FileWarning className="h-5 w-5 text-red-500" />,
      };
    }

    if (currentStatus === "COMPLETED") {
      return {
        label: t.jobs.completed,
        color: "text-emerald-500 border-emerald-500/20 bg-emerald-500/5",
        icon: <Cpu className="h-5 w-5 text-emerald-500" />,
      };
    }

    if (currentStatus === "QUEUED") {
      return {
        label: t.jobs.queued,
        color: "text-sky-500 border-sky-500/20 bg-sky-500/5",
        icon: <Cpu className="h-5 w-5 text-sky-500 animate-pulse" />,
      };
    }

    // Jika RUNNING, petakan berdasarkan kombinasi stage dan progress untuk akurasi flow monitoring
    if (currentStatus === "RUNNING") {
      if (currentStage === "PARSE" || currentProgress < 30) {
        return {
          label: t.jobs.stageParse,
          color: "text-amber-500 border-amber-500/20 bg-amber-500/5",
          icon: <Cpu className="h-5 w-5 text-amber-500 animate-spin" />,
        };
      }
      
      if (currentStage === "EXTRACT_PROFILE" || (currentProgress >= 30 && currentProgress < 50)) {
        return {
          label: t.jobs.stageExtractProfile,
          color: "text-indigo-500 border-indigo-500/20 bg-indigo-500/5",
          icon: <Cpu className="h-5 w-5 text-indigo-500 animate-pulse" />,
        };
      }

      if (currentStage === "EXTRACT_IPO" ? currentProgress < 70 : (currentProgress >= 50 && currentProgress < 70)) {
        return {
          label: t.jobs.stageExtractIpo,
          color: "text-blue-500 border-blue-500/20 bg-blue-500/5",
          icon: <Cpu className="h-5 w-5 text-blue-500 animate-pulse" />,
        };
      }

      // Validating stage (grounding check)
      if (currentProgress >= 70 && currentProgress < 85) {
        return {
          label: t.jobs.stageValidate,
          color: "text-sky-500 border-sky-500/20 bg-sky-500/5",
          icon: <Cpu className="h-5 w-5 text-sky-500 animate-pulse" />,
        };
      }

      // Synthesizing stage (recommendation & anomaly check)
      if (currentProgress >= 85) {
        return {
          label: t.jobs.stageCompleted,
          color: "text-violet-500 border-violet-500/20 bg-violet-500/5",
          icon: <Cpu className="h-5 w-5 text-violet-500 animate-bounce" />,
        };
      }
    }

    return {
      label: t.jobs.queued,
      color: "text-sky-500 border-sky-500/20 bg-sky-500/5",
      icon: <Cpu className="h-5 w-5 text-sky-500 animate-pulse" />,
    };
  };

  const stageInfo = getStageInfo(status, stage, progress);
  const isFailed = status === "FAILED";

  return (
    <Card className="border-border/40 bg-card/65 backdrop-blur-md shadow-2xl overflow-hidden relative">
      {/* Glow Effect Top Border */}
      <div 
        className="absolute top-0 left-0 right-0 h-[2px] transition-colors duration-500"
        style={{
          backgroundColor: isFailed 
            ? "var(--destructive)" 
            : status === "COMPLETED" 
              ? "var(--accent)" 
              : "var(--secondary)"
        }}
      />

      <CardHeader className="border-b border-border/30 pb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-secondary/10 rounded-lg text-secondary">
              <Cpu className="h-5 w-5" />
            </span>
            <span className="text-[10px] tracking-widest text-muted-foreground uppercase font-bold">
              Multi-Agent AI Engine
            </span>
          </div>
          <StatusBadge status={status} />
        </div>
        <CardTitle className="text-xl font-bold font-heading text-foreground">
          {t.jobs.monitoringTitle}
        </CardTitle>
        <CardDescription className="text-muted-foreground text-xs leading-relaxed mt-2">
          {t.jobs.monitoringDesc}
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Warning stream error (transient status reconnect fallback) */}
        <AnimatePresence>
          {streamError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-2 p-3 rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-500 text-xs"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{streamError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-foreground flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                {status === "RUNNING" && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                )}
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: isFailed ? "var(--destructive)" : status === "COMPLETED" ? "var(--accent)" : "var(--secondary)" }}></span>
              </span>
              <span aria-live="polite">{stageInfo.label}</span>
            </span>
            <span className="font-mono text-foreground font-bold">
              {progress}%
            </span>
          </div>

          <div className="relative">
            <Progress value={progress} className="w-full">
              <ProgressTrack className="h-2 bg-muted/30">
                <ProgressIndicator 
                  className="h-full rounded-full transition-all duration-500" 
                  style={{
                    backgroundColor: isFailed 
                      ? "var(--destructive)" 
                      : status === "COMPLETED" 
                        ? "var(--accent)" 
                        : "var(--secondary)"
                  }}
                />
              </ProgressTrack>
            </Progress>
          </div>
        </div>

        {/* Informational Status Card */}
        <AnimatePresence mode="wait">
          {!isFailed ? (
            <motion.div
              key="running-info"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className={`flex items-start gap-3 p-4 rounded-lg border transition-colors duration-500 ${stageInfo.color}`}
            >
              <div className="shrink-0 mt-0.5">
                {stageInfo.icon}
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-foreground">
                  {status === "QUEUED" ? "Pipeline Diantrekan" : status === "COMPLETED" ? "Selesai" : "Mengekstraksi Parameter"}
                </h4>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {status === "QUEUED" && "Pekerjaan sedang menunggu alokasi worker server. AI akan segera memproses."}
                  {status === "RUNNING" && `Agen sedang melakukan grounding, parsing, dan ekstraksi data keuangan, valuasi, struktur legalitas, serta risiko.`}
                  {status === "COMPLETED" && "Semua parameter prospektus berhasil dianalisis. Anda dapat melihat dasbor sekarang."}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="error-info"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-4"
            >
              {/* Error Details */}
              <div className="flex items-start gap-3 p-4 rounded-lg border border-destructive/20 bg-destructive/10">
                <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-foreground">
                    {t.jobs.errorHeader} ({error?.code || "ExtractionError"})
                  </h4>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {error?.message || "Terjadi kegagalan LLM Agen saat mengekstraksi data prospektus."}
                  </p>
                </div>
              </div>

              {/* Retry Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  onClick={onRetry}
                  disabled={isRetrying}
                  className="flex-1 bg-secondary text-secondary-foreground hover:bg-secondary/90 text-xs font-semibold py-5"
                >
                  <RefreshCcw className={`h-4 w-4 mr-2 ${isRetrying ? "animate-spin" : ""}`} />
                  {isRetrying ? t.common.loading : t.jobs.retryJob}
                </Button>
                {onRetryDoc && (
                  <Button
                    onClick={onRetryDoc}
                    disabled={isRetryingDoc}
                    variant="outline"
                    className="flex-1 border-border text-foreground hover:bg-muted/30 text-xs font-semibold py-5"
                  >
                    <RefreshCcw className={`h-4 w-4 mr-2 ${isRetryingDoc ? "animate-spin" : ""}`} />
                    {isRetryingDoc ? t.common.loading : t.jobs.retryDoc}
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
