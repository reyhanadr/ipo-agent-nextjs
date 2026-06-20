import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { ExtractionResult } from "../api/schemas";

export const EXTRACTION_RESULT_KEYS = {
  detail: (id: string) => ["extraction-result", id] as const,
};

export function useExtractionResult(id: string | null) {
  return useQuery({
    queryKey: id ? EXTRACTION_RESULT_KEYS.detail(id) : ["extraction-result", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Document ID tidak tersedia");
      return fetchEnvelope<ExtractionResult>(`/documents/${id}/result`);
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
