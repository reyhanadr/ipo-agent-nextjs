import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { retryDashboardJob } from "../api/dashboard.service";
import { DASHBOARD_KEYS } from "./dashboard-keys";
import { useTranslation } from "../stores/language.store";

export function useRetryDashboardJob() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: (jobId: string) => retryDashboardJob(jobId),
    onSuccess: (data) => {
      toast.success(
        t.mainDashboard?.activity?.confirmBtn === "Yes, Retry"
          ? "Job retry triggered successfully."
          : "Ulangi analisis pekerjaan berhasil dijalankan."
      );
      
      // Invalidate dashboard stats & docs list & activity
      queryClient.invalidateQueries({ queryKey: DASHBOARD_KEYS.stats() });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_KEYS.activity() });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'docs'] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to retry job");
    },
  });
}
