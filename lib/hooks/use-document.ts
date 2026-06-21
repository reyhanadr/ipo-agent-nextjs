import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { Document, IngestionStatus } from "../api/schemas";

export const DOCUMENT_QUERY_KEYS = {
  detail: (id: string) => ["document", id] as const,
};

/**
 * Hook untuk memantau status dokumen (Document) via GET /documents/{id}.
 * 
 * @param id ID Dokumen (Document ID)
 * @param options Opsi kontrol polling
 */
export function useDocument(
  id: string | null,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | ((data: Document | undefined) => number | false);
  }
) {
  return useQuery({
    queryKey: id ? DOCUMENT_QUERY_KEYS.detail(id) : ["document", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Document ID tidak tersedia");
      const doc = (await fetchEnvelope<unknown>(`/documents/${id}`)) as (Omit<Document, "status"> & { status: string }) | null;
      if (doc) {
        return {
          ...doc,
          status: (doc.status === "DONE" ? "COMPLETED" : doc.status) as IngestionStatus,
        } as Document;
      }
      return doc as unknown as Document;
    },
    enabled: !!id && (options?.enabled ?? true),
    refetchInterval: (query) => {
      const data = query.state.data;
      
      // Jika status dokumen sudah terminal (COMPLETED atau FAILED), matikan polling
      if (data?.status === "COMPLETED" || data?.status === "FAILED") {
        return false;
      }
      
      if (options?.refetchInterval !== undefined) {
        if (typeof options.refetchInterval === "function") {
          return options.refetchInterval(data);
        }
        return options.refetchInterval;
      }
      
      return 2000;
    },
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });
}
export type { Document };
