import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { parseDashboardSSELines } from "../utils/parseSSE";
import { DASHBOARD_KEYS } from "./dashboard-keys";
import { ActivityEvent, DashboardStats } from "../api/schemas";

export function useDashboardStream() {
  const queryClient = useQueryClient();
  const [isStreaming, setIsStreaming] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const reconnectCountRef = useRef(0);
  const reconnectTimeoutRef = useRef<any>(null);
  const maxReconnects = 5;

  useEffect(() => {
    let active = true;

    async function startStream() {
      if (!active) return;

      setIsStreaming(true);

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch("/api/bff/dashboard/stream", {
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

        // Connection successful, reset reconnects and error
        reconnectCountRef.current = 0;
        setError(null);
        setIsFallback(false);

        while (active) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }

          const textChunk = decoder.decode(value, { stream: true });
          const events = parseDashboardSSELines(textChunk, buffer);

          for (const event of events) {
            if (!active) break;
            if (!event) continue;

            const { event_type, data } = event;
            if (!data) continue;

            if (event_type === "stats") {
              // Direct stats update
              const statsData = data as DashboardStats;
              queryClient.setQueryData(DASHBOARD_KEYS.stats(), statsData);
            } else {
              // It is an activity event
              const activityEvent = data as ActivityEvent;
              if (!activityEvent || !activityEvent.event_type) continue;

              // Update activity feed
              queryClient.setQueryData<{ events: ActivityEvent[] }>(
                DASHBOARD_KEYS.activity(),
                (old) => {
                  if (!old || !Array.isArray(old.events)) return { events: [activityEvent] };
                  
                  // Filter out any potential invalid elements
                  const events = old.events.filter(Boolean);
                  
                  // For progress updates or started stages, update in place if possible
                  const existingIdx = activityEvent.job_id
                    ? events.findIndex((e) => e && e.job_id === activityEvent.job_id && e.event_type === activityEvent.event_type)
                    : -1;

                  if (existingIdx !== -1) {
                    events[existingIdx] = {
                      ...events[existingIdx],
                      ...activityEvent,
                      details: {
                        ...(events[existingIdx]?.details || {}),
                        ...(activityEvent.details || {}),
                      },
                    };
                  } else {
                    events.unshift(activityEvent);
                  }

                  // Limit to max 50 events in local cache to prevent performance degradation
                  if (events.length > 50) {
                    events.pop();
                  }

                  return { events };
                }
              );

              // Invalidate document query keys to trigger refetch
              queryClient.invalidateQueries({
                queryKey: ['dashboard', 'docs'],
              });

              // Invalidate stats on key transitions
              if (
                ["JOB_COMPLETED", "JOB_FAILED", "JOB_RETRIED", "DOCUMENT_UPLOADED"].includes(
                  activityEvent.event_type
                )
              ) {
                queryClient.invalidateQueries({
                  queryKey: DASHBOARD_KEYS.stats(),
                });
              }
            }
          }
        }
      } catch (err: any) {
        if (err.name === "AbortError" || !active) {
          return;
        }

        console.error("Kesalahan koneksi SSE Dashboard Stream:", err);

        if (active) {
          if (reconnectCountRef.current < maxReconnects) {
            reconnectCountRef.current += 1;
            const backoffDelay = Math.pow(2, reconnectCountRef.current) * 1000;
            console.warn(
              `Mencoba menghubungkan kembali SSE dashboard dalam ${backoffDelay}ms (Percobaan ${reconnectCountRef.current}/${maxReconnects})...`
            );

            reconnectTimeoutRef.current = setTimeout(() => {
              if (active) {
                startStream();
              }
            }, backoffDelay);
          } else {
            console.error("Gagal menyambung ke stream SSE dashboard. Beralih ke fallback polling.");
            setError("Gagal tersambung ke layanan real-time. Memantau via polling fallback.");
            setIsStreaming(false);
            setIsFallback(true);
          }
        }
      }
    }

    startStream();

    return () => {
      active = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [queryClient]);

  return { isStreaming, isFallback, error };
}
