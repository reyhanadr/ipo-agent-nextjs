import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { OwnershipResponse } from "../api/schemas";

export const OWNERSHIP_KEYS = {
  detail: (id: string) => ["ownership", id] as const,
};

export function useOwnership(id: string | null) {
  return useQuery({
    queryKey: id ? OWNERSHIP_KEYS.detail(id) : ["ownership", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Document ID tidak tersedia");
      return fetchEnvelope<OwnershipResponse>(`/documents/${id}/ownership`);
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
