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
      const data = await fetchEnvelope<any>(`/documents/${id}/report`);
      if (data && Array.isArray(data.ownership_structure)) {
        data.ownership_structure = data.ownership_structure.map((item: any) => ({
          ...item,
          snapshot: item.snapshot === "BEFORE_IPO" ? "PRE_IPO" : item.snapshot === "AFTER_IPO" ? "POST_IPO" : item.snapshot
        }));
      }
      return data as FullReportResponse;
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
