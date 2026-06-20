import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { parseSSELines } from "../utils/parseSSE";
import { Job, JobStatus } from "../api/schemas";

/**
 * Hook untuk memantau status pekerjaan ekstraksi dokumen secara real-time
 * menggunakan Server-Sent Events (SSE) dengan mekanisme fallback polling.
 * 
 * @param jobId ID Pekerjaan (Job ID)
 * @param documentId ID Dokumen (Document ID)
 * @param options Callback untuk fallback polling atau event terminal
 */
export function useJobStream(
  jobId: string | null,
  documentId: string | null,
  options?: {
    onFallback?: () => void;
    onTerminal?: (status: JobStatus) => void;
  }
) {
  const queryClient = useQueryClient();
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const reconnectCountRef = useRef(0);
  const reconnectTimeoutRef = useRef<any>(null);
  const maxReconnects = 3;

  useEffect(() => {
    if (!jobId || !documentId) {
      setIsStreaming(false);
      return;
    }

    // Reset state & counter saat jobId berubah
    reconnectCountRef.current = 0;
    setError(null);
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    let active = true;

    async function startStream() {
      if (!jobId || !active) return;

      setIsStreaming(true);
      
      // Batalkan koneksi sebelumnya jika ada
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        // BFF Proxy route (e.g. /api/bff/jobs/{id}/stream)
        const response = await fetch(`/api/bff/jobs/${jobId}/stream`, {
          signal: controller.signal,
          headers: {
            "Accept": "text/event-stream",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP Error ${response.status}: ${response.statusText}`);
        }

        if (!response.body) {
          throw new Error("Response body dari stream kosong.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        const buffer = { value: "" };

        // Koneksi berhasil terbuka, reset reconnect counter
        reconnectCountRef.current = 0;

        while (active) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }

          const textChunk = decoder.decode(value, { stream: true });
          const events = parseSSELines(textChunk, buffer);

          for (const event of events) {
            if (!active) break;

            const jobData: Job = {
              id: event.job_id,
              document_id: documentId!,
              status: event.status,
              stage: event.stage,
              progress: event.progress,
              error: event.error,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };

            // Tulis progres langsung ke TanStack Query cache
            queryClient.setQueryData(["job", jobId], jobData);

            // Jika mencapai terminal state (COMPLETED / FAILED), tutup stream
            if (event.status === "COMPLETED" || event.status === "FAILED") {
              options?.onTerminal?.(event.status);
              active = false;
              controller.abort();
              setIsStreaming(false);
              return;
            }
          }
        }
      } catch (err: any) {
        if (err.name === "AbortError" || !active) {
          // Di-abort secara sengaja (unmount atau terminal state)
          return;
        }

        console.error("Kesalahan koneksi SSE Stream:", err);

        // Periksa apakah status sudah terminal sebelum mencoba menyambungkan ulang
        const cachedData = queryClient.getQueryData<Job>(["job", jobId]);
        const isTerminal = cachedData?.status === "COMPLETED" || cachedData?.status === "FAILED";

        if (!isTerminal && active) {
          if (reconnectCountRef.current < maxReconnects) {
            reconnectCountRef.current += 1;
            // Exponential backoff: 2^reconnect * 1000 ms (2s, 4s, 8s)
            const backoffDelay = Math.pow(2, reconnectCountRef.current) * 1000;
            console.warn(
              `Mencoba menghubungkan kembali SSE dalam ${backoffDelay}ms (Percobaan ${reconnectCountRef.current}/${maxReconnects})...`
            );
            
            reconnectTimeoutRef.current = setTimeout(() => {
              if (active) {
                startStream();
              }
            }, backoffDelay);
          } else {
            // Reconnect habis, beralih ke fallback polling
            console.error("Gagal menyambung ke stream SSE setelah batas maksimum reconnect. Beralih ke fallback polling.");
            setError("Gagal tersambung ke layanan real-time. Memantau via polling fallback.");
            setIsStreaming(false);
            options?.onFallback?.();
          }
        }
      }
    }

    startStream();

    // Cleanup saat unmount atau dep berubah
    return () => {
      active = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [jobId, documentId, queryClient]);

  return { isStreaming, error };
}
