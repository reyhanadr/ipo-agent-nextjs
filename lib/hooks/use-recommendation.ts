import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { RecommendationResponse } from "../api/schemas";

export const RECOMMENDATION_KEYS = {
  detail: (id: string) => ["recommendation", id] as const,
};

export function useRecommendation(id: string | null) {
  return useQuery({
    queryKey: id ? RECOMMENDATION_KEYS.detail(id) : ["recommendation", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Document ID tidak tersedia");
      return fetchEnvelope<RecommendationResponse>(`/documents/${id}/recommendation`);
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
