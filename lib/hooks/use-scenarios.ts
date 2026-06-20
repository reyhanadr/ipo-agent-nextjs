import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { ScenariosResponse } from "../api/schemas";

export const SCENARIOS_KEYS = {
  detail: (id: string) => ["scenarios", id] as const,
};

export function useScenarios(id: string | null) {
  return useQuery({
    queryKey: id ? SCENARIOS_KEYS.detail(id) : ["scenarios", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Document ID tidak tersedia");
      return fetchEnvelope<ScenariosResponse>(`/documents/${id}/scenarios`);
    },
    enabled: !!id,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
