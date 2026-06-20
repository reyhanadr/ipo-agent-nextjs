import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { AnomaliesResponse } from "../api/schemas";

export const ANOMALIES_KEYS = {
  detail: (id: string) => ["anomalies", id] as const,
};

export function useAnomalies(id: string | null) {
  return useQuery({
    queryKey: id ? ANOMALIES_KEYS.detail(id) : ["anomalies", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Document ID tidak tersedia");
      return fetchEnvelope<AnomaliesResponse>(`/documents/${id}/anomalies`);
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
