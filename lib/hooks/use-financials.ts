import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { FinancialsResponse } from "../api/schemas";

export const FINANCIALS_KEYS = {
  detail: (id: string) => ["financials", id] as const,
};

export function useFinancials(id: string | null) {
  return useQuery({
    queryKey: id ? FINANCIALS_KEYS.detail(id) : ["financials", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Document ID tidak tersedia");
      return fetchEnvelope<FinancialsResponse>(`/documents/${id}/financials`);
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
