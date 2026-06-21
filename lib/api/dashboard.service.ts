import { fetchEnvelope } from "./client";
import {
  DashboardStats,
  DashboardDocumentsResponse,
  ActivityEvent,
  DocumentOverviewData,
  RetryResponseData,
  DocTableFilters,
  ExportResponse,
  IngestionStatus,
} from "./schemas";

export async function getDashboardStats(): Promise<DashboardStats> {
  return fetchEnvelope<DashboardStats>("/dashboard/stats");
}

export async function getDashboardDocuments(
  filters: DocTableFilters
): Promise<DashboardDocumentsResponse> {
  const query = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      // Don't send default pagination / sorting parameters to backend by default
      if (key === "sort_by" && value === "created_at") return;
      if (key === "sort_dir" && value === "desc") return;
      if (key === "page" && Number(value) === 1) return;
      if (key === "page_size" && Number(value) === 20) return;

      query.set(key, String(value));
    }
  });
  
  const queryString = query.toString();
  const path = queryString ? `/dashboard/documents?${queryString}` : "/dashboard/documents";
  const rawData = (await fetchEnvelope<unknown>(path)) as {
    documents?: unknown[];
    items?: unknown[];
    meta?: unknown;
    pagination?: unknown;
  } | null;

  // Normalize response to support both { documents, meta } and { items, pagination }
  const rawDocuments = rawData?.documents || rawData?.items || [];
  const documents = rawDocuments.map((doc: unknown) => {
    const d = doc as Record<string, unknown>;
    return {
      ...d,
      status: d.status === "DONE" ? "COMPLETED" : d.status,
    };
  });

  const meta = rawData?.meta || rawData?.pagination || {
    page: 1,
    page_size: 20,
    total_items: documents.length,
    total_pages: 1
  };

  return {
    documents,
    meta
  } as DashboardDocumentsResponse;
}

export async function getDashboardActivity(
  limit?: number
): Promise<{ events: ActivityEvent[] }> {
  const path = limit ? `/dashboard/activity?limit=${limit}` : "/dashboard/activity";
  const rawData = (await fetchEnvelope<unknown>(path)) as {
    events?: unknown[];
  } | null;
  
  const rawEvents = rawData?.events || [];
  const events = rawEvents.map((event: unknown) => {
    const ev = event as Omit<ActivityEvent, "details"> & { details?: Record<string, unknown> | null };
    const details = ev.details ? { ...ev.details } : undefined;
    if (details) {
      if (details.status === "DONE" || details.status === "SUCCESS") {
        details.status = "COMPLETED";
      } else if (details.status === "FAILURE") {
        details.status = "FAILED";
      }
    }
    return {
      ...ev,
      details,
    } as ActivityEvent;
  });

  return { events };
}

export async function getDocumentOverview(
  docId: string
): Promise<DocumentOverviewData> {
  const data = (await fetchEnvelope<unknown>(`/documents/${docId}/overview`)) as (Omit<DocumentOverviewData, "status"> & { status: string }) | null;
  if (data) {
    return {
      ...data,
      status: (data.status === "DONE" ? "COMPLETED" : data.status) as IngestionStatus,
    };
  }
  throw new Error("Document overview data tidak ditemukan");
}

export async function retryDashboardJob(
  jobId: string
): Promise<RetryResponseData> {
  return fetchEnvelope<RetryResponseData>(`/dashboard/jobs/${jobId}/retry`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function exportDocument(
  docId: string,
  format: "json" | "pdf"
): Promise<void> {
  const res = await fetchEnvelope<ExportResponse>(
    `/documents/${docId}/export?format=${format}`
  );

  const content = res.content;
  const filename = res.filename || `export-${docId}.${format}`;

  let blob: Blob;
  if (format === "json") {
    let jsonString = content;
    try {
      jsonString = atob(content);
    } catch {
      // not base64, use raw content
    }
    blob = new Blob([jsonString], { type: "application/json" });
  } else {
    const byteCharacters = atob(content);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    blob = new Blob([byteArray], { type: "application/pdf" });
  }

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}
