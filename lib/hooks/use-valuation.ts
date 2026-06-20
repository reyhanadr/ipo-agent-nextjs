import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { ValuationResponse } from "../api/schemas";

export const VALUATION_KEYS = {
  detail: (id: string) => ["valuation", id] as const,
};

export function useValuation(id: string | null) {
  return useQuery({
    queryKey: id ? VALUATION_KEYS.detail(id) : ["valuation", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Document ID tidak tersedia");
      return fetchEnvelope<ValuationResponse>(`/documents/${id}/valuation`);
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
