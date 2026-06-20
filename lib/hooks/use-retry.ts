import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { RetryResponseData } from "../api/schemas";
import { useUploadStore } from "../stores/upload.store";
import { useTranslation } from "../stores/language.store";
import { toast } from "sonner";

/**
 * Hook untuk melakukan retry pemrosesan ekstraksi pada tingkat Job.
 * Mengirimkan POST ke /jobs/{id}/retry
 */
export function useRetryJob() {
  const queryClient = useQueryClient();
  const { setUploadResult, setStatus, setError } = useUploadStore();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (jobId: string) => {
      return fetchEnvelope<RetryResponseData>(`/jobs/${jobId}/retry`, {
        method: "POST",
      });
    },
    onSuccess: (data) => {
      const newJobId = data.job_id;
      const docId = data.document_id;

      // Update state global Zustand dengan job_id baru dari backend
      setUploadResult(docId, newJobId);
      setStatus("QUEUED");
      setError(null);

      // Inisialisasi status pekerjaan baru di cache TanStack Query
      queryClient.setQueryData(["job", newJobId], {
        id: newJobId,
        document_id: docId,
        status: "QUEUED",
        stage: "PARSE",
        progress: 0,
        error: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      toast.success(t.upload.successMessage || "Retry berhasil dijalankan. Ekstraksi dimulai kembali.");
    },
    onError: (err: any) => {
      const msg = err.message || "Gagal memicu proses retry job.";
      toast.error(msg);
    },
  });
}

/**
 * Hook untuk melakukan retry pemrosesan ekstraksi pada tingkat Dokumen.
 * Mengirimkan POST ke /documents/{id}/retry
 */
export function useRetryDocument() {
  const queryClient = useQueryClient();
  const { setUploadResult, setStatus, setError } = useUploadStore();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (docId: string) => {
      return fetchEnvelope<RetryResponseData>(`/documents/${docId}/retry`, {
        method: "POST",
      });
    },
    onSuccess: (data) => {
      const newJobId = data.job_id;
      const docId = data.document_id;

      // Update state global Zustand dengan job_id baru dari backend
      setUploadResult(docId, newJobId);
      setStatus("QUEUED");
      setError(null);

      // Inisialisasi status pekerjaan baru di cache TanStack Query
      queryClient.setQueryData(["job", newJobId], {
        id: newJobId,
        document_id: docId,
        status: "QUEUED",
        stage: "PARSE",
        progress: 0,
        error: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      toast.success(t.upload.successMessage || "Retry berhasil dijalankan. Ekstraksi dimulai kembali.");
    },
    onError: (err: any) => {
      const msg = err.message || "Gagal memicu proses retry dokumen.";
      toast.error(msg);
    },
  });
}
