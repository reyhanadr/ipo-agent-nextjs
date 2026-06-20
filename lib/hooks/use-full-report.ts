import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { FullReportResponse } from "../api/schemas";

export const FULL_REPORT_KEYS = {
  detail: (id: string) => ["full-report", id] as const,
};

export function useFullReport(id: string | null) {
  return useQuery({
    queryKey: id ? FULL_REPORT_KEYS.detail(id) : ["full-report", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Document ID tidak tersedia");
      return fetchEnvelope<FullReportResponse>(`/documents/${id}/report`);
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
