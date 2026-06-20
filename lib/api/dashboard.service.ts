import { fetchEnvelope } from "./client";
import {
  DashboardStats,
  DashboardDocumentsResponse,
  ActivityEvent,
  DocumentOverviewData,
  RetryResponseData,
  DocTableFilters,
  ExportResponse,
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
      query.set(key, String(value));
    }
  });
  return fetchEnvelope<DashboardDocumentsResponse>(
    `/dashboard/documents?${query.toString()}`
  );
}

export async function getDashboardActivity(
  limit?: number
): Promise<{ events: ActivityEvent[] }> {
  const path = limit ? `/dashboard/activity?limit=${limit}` : "/dashboard/activity";
  return fetchEnvelope<{ events: ActivityEvent[] }>(path);
}

export async function getDocumentOverview(
  docId: string
): Promise<DocumentOverviewData> {
  return fetchEnvelope<DocumentOverviewData>(`/documents/${docId}/overview`);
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
