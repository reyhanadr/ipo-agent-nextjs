"use client";

import React, { use, useState, useEffect } from "react";
import { useUploadStore } from "@/lib/stores/upload.store";
import { useTranslation } from "@/lib/stores/language.store";
import { useDocument } from "@/lib/hooks/use-document";
import { useJob } from "@/lib/hooks/use-job";
import { useJobStream } from "@/lib/hooks/use-job-stream";
import { useRetryJob, useRetryDocument } from "@/lib/hooks/use-retry";
import { JobProgressPanel } from "@/components/jobs/job-progress-panel";
import { AnalysisDashboard } from "@/components/analysis/analysis-dashboard";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Cpu, AlertTriangle } from "lucide-react";
import Link from "next/link";

interface DocumentPageProps {
  params: Promise<{ id: string }>;
}

export default function DocumentPage({ params }: DocumentPageProps) {
  const { id: documentId } = use(params);
  const { t } = useTranslation();
  
  // Ambil state upload awal jika ada dari store
  const { jobId: storeJobId, file, setUploadResult } = useUploadStore();
  
  // Mengelola activeJobId lokal agar responsif terhadap retry yang mengembalikan new job ID
  const [activeJobId, setActiveJobId] = useState<string | null>(storeJobId);

  // Jika storeJobId di-update (misal setelah upload), sinkronkan ke local state
  useEffect(() => {
    if (storeJobId) {
      setActiveJobId(storeJobId);
    }
  }, [storeJobId]);

  // 1. Ambil status dokumen (berguna sebagai sumber kebenaran utama, terutama jika page di-refresh/diakses langsung)
  const { data: document, isLoading: isDocLoading, error: docError } = useDocument(documentId);

  // Hubungkan ke state machine polling fallback jika SSE gagal
  const [enablePolling, setEnablePolling] = useState(false);

  // 2. Mengaktifkan SSE Stream untuk pelacakan jika activeJobId tersedia dan status belum COMPLETED/FAILED
  const isTerminalFromDoc = document?.status === "COMPLETED" || document?.status === "FAILED";
  const shouldConnectStream = !!activeJobId && !isTerminalFromDoc;

  const { isStreaming, error: streamError } = useJobStream(
    shouldConnectStream ? activeJobId : null,
    documentId,
    {
      onFallback: () => {
        setEnablePolling(true);
      },
      onTerminal: (status) => {
        setEnablePolling(false);
      },
    }
  );

  // 3. Mengaktifkan Polling Fallback (hanya berjalan jika stream gagal/reconnect habis atau stream tidak aktif)
  const { data: job, isLoading: isJobLoading } = useJob(
    shouldConnectStream && (enablePolling || !isStreaming) ? activeJobId : null,
    {
      refetchInterval: 2000,
    }
  );

  // 4. Hook Retry
  const retryJobMutation = useRetryJob();
  const retryDocMutation = useRetryDocument();

  // Sinkronkan new job ID dari retry ke state lokal agar memicu restart SSE stream
  useEffect(() => {
    if (retryJobMutation.data?.job_id) {
      setActiveJobId(retryJobMutation.data.job_id);
    }
    if (retryDocMutation.data?.job_id) {
      setActiveJobId(retryDocMutation.data.job_id);
    }
  }, [retryJobMutation.data, retryDocMutation.data]);

  const handleRetry = () => {
    if (activeJobId) {
      retryJobMutation.mutate(activeJobId);
    } else {
      retryDocMutation.mutate(documentId);
    }
  };

  const handleRetryFull = () => {
    retryDocMutation.mutate(documentId);
  };

  // Menentukan status & progres akhir dari gabungan SSE, Polling, dan Dokumen
  let status: any = "QUEUED";
  let stage: any = "PARSE";
  let progress = 0;
  let jobError: any = null;

  if (document) {
    // Gunakan status dokumen sebagai dasar
    if (document.status === "COMPLETED") {
      status = "COMPLETED";
      stage = "COMPLETED";
      progress = 100;
    } else if (document.status === "FAILED") {
      status = "FAILED";
      progress = 50; // default failure representation
    } else {
      // Map status dokumen jika tidak ada detail job
      status = document.status === "PARSING" ? "RUNNING" : document.status;
      stage = document.status === "PARSING" ? "PARSE" : "EXTRACT_PROFILE";
      progress = document.status === "QUEUED" ? 5 : document.status === "PARSING" ? 25 : 55;
    }
  }


  // Membaca data cache saat ini secara langsung untuk menghindari kedipan
  // React query cache-state
  const currentCachedJob = job; 

  if (currentCachedJob) {
    status = currentCachedJob.status;
    stage = currentCachedJob.stage;
    progress = currentCachedJob.progress;
    jobError = currentCachedJob.error;
  }

  const isCompleted = status === "COMPLETED" || document?.status === "COMPLETED";

  // Loading state awal dokumen
  if (isDocLoading && !document) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-foreground items-center justify-center p-4">
        <Cpu className="h-8 w-8 animate-spin text-secondary mb-4" />
        <p className="text-xs text-muted-foreground font-mono">{t.common.loading}</p>
      </div>
    );
  }

  // Error jika dokumen tidak ditemukan
  if (docError) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-foreground items-center justify-center p-4 space-y-4">
        <AlertTriangle className="h-10 w-10 text-red-500" />
        <h3 className="text-sm font-bold">{t.common.error}</h3>
        <p className="text-xs text-muted-foreground">Dokumen tidak ditemukan atau akses ditolak.</p>
        <Link href="/">
          <Button className="bg-secondary text-secondary-foreground text-xs">{t.common.home}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="shrink-0 z-50 w-full border-b border-border/40 bg-background/60 backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-6xl items-center px-4">
          <Link href="/" passHref className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mr-4">
            <ArrowLeft className="h-4 w-4" />
            <span>{t.common.home}</span>
          </Link>
          <div className="h-4 w-[1px] bg-border/60 mr-4" />
          <span className="font-heading font-semibold text-sm truncate max-w-xs text-foreground">
            {file?.name || document?.filename || "Analisis Dokumen"}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto max-w-6xl px-4 flex flex-col min-h-0">
        {!isCompleted ? (
          /* TAMPILAN GATING: Progress panel jika ekstraksi belum selesai */
          <div className="max-w-3xl mx-auto w-full py-12 my-auto">
            <JobProgressPanel
              status={status}
              stage={stage}
              progress={progress}
              error={jobError}
              onRetry={handleRetry}
              isRetrying={retryJobMutation.isPending}
              onRetryDoc={handleRetryFull}
              isRetryingDoc={retryDocMutation.isPending}
              streamError={streamError}
            />
          </div>
        ) : (
          /* TAMPILAN DASHBOARD: Terbuka saat status COMPLETED */
          <div className="flex-1 min-h-0 py-4">
            <AnalysisDashboard documentId={documentId} />
          </div>
        )}
      </main>
    </div>
  );
}
