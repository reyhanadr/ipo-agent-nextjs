import { useQuery } from "@tanstack/react-query";
import { getDocumentOverview } from "../api/dashboard.service";

export function useDocumentOverview(docId: string | null) {
  return useQuery({
    queryKey: ["document", docId, "overview"],
    queryFn: () => {
      if (!docId) throw new Error("Document ID tidak tersedia");
      return getDocumentOverview(docId);
    },
    enabled: !!docId,
    staleTime: 300000, // 5 minutes cache
    refetchOnWindowFocus: false,
  });
}
