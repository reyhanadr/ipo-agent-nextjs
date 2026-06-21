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
      const data = await fetchEnvelope<any>(`/documents/${id}/ownership`);
      if (data && Array.isArray(data.ownership_structure)) {
        data.ownership_structure = data.ownership_structure.map((item: any) => ({
          ...item,
          snapshot: item.snapshot === "BEFORE_IPO" ? "PRE_IPO" : item.snapshot === "AFTER_IPO" ? "POST_IPO" : item.snapshot
        }));
      }
      return data as OwnershipResponse;
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
