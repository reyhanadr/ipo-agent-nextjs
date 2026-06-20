import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { AffiliatesResponse } from "../api/schemas";

export const AFFILIATES_KEYS = {
  detail: (id: string) => ["affiliates", id] as const,
};

export function useAffiliates(id: string | null) {
  return useQuery({
    queryKey: id ? AFFILIATES_KEYS.detail(id) : ["affiliates", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Document ID tidak tersedia");
      return fetchEnvelope<AffiliatesResponse>(`/documents/${id}/affiliates`);
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
