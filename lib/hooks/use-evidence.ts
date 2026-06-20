import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { EvidenceResponse } from "../api/schemas";

export const EVIDENCE_KEYS = {
  detail: (id: string) => ["evidence", id] as const,
};

export function useEvidence(id: string | null) {
  return useQuery({
    queryKey: id ? EVIDENCE_KEYS.detail(id) : ["evidence", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Document ID tidak tersedia");
      return fetchEnvelope<EvidenceResponse>(`/documents/${id}/evidence`);
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
