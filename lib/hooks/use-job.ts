import { useQuery } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { Job, JobStatus } from "../api/schemas";

export const JOB_QUERY_KEYS = {
  detail: (id: string) => ["job", id] as const,
};

/**
 * Hook untuk memantau status pekerjaan ekstraksi dokumen (Job) via Polling.
 * 
 * @param id ID Pekerjaan (Job ID)
 * @param options Opsi untuk mengontrol polling
 * @returns React Query result containing Job data
 */
export function useJob(
  id: string | null,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | ((data: Job | undefined) => number | false);
  }
) {
  return useQuery({
    queryKey: id ? JOB_QUERY_KEYS.detail(id) : ["job", "null"],
    queryFn: async () => {
      if (!id) throw new Error("Job ID tidak tersedia");
      const job = (await fetchEnvelope<unknown>(`/jobs/${id}`)) as (Omit<Job, "status"> & { status: string }) | null;
      if (job) {
        let status = job.status;
        if (status === "DONE" || status === "SUCCESS") {
          status = "COMPLETED";
        } else if (status === "FAILURE") {
          status = "FAILED";
        }
        return {
          ...job,
          status: status as JobStatus,
        } as Job;
      }
      return job as unknown as Job;
    },
    enabled: !!id && (options?.enabled ?? true),
    refetchInterval: (query) => {
      const data = query.state.data;
      
      // Jika sudah mencapai status terminal (COMPLETED atau FAILED), matikan polling
      if (data?.status === "COMPLETED" || data?.status === "FAILED") {
        return false;
      }
      
      // Gunakan refetchInterval dari opsi jika bertipe number
      if (options?.refetchInterval !== undefined) {
        if (typeof options.refetchInterval === "function") {
          return options.refetchInterval(data);
        }
        return options.refetchInterval;
      }
      
      // Default polling interval jika status non-terminal adalah 2000ms
      return 2000;
    },
    // Jangan lakukan refresh otomatis saat window focus agar tidak mengganggu progress UI
    refetchOnWindowFocus: false,
    // Tetapkan staleTime ke infinity agar cache tidak dianggap kedaluwarsa secara acak
    staleTime: Infinity,
  });
}
