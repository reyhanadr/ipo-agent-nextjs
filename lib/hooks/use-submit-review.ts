import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchEnvelope } from "../api/client";
import { RecommendationResponse, HITLReviewRequest } from "../api/schemas";
import { RECOMMENDATION_KEYS } from "./use-recommendation";
import { FULL_REPORT_KEYS } from "./use-full-report";
import { toast } from "sonner";
import { useTranslation } from "../stores/language.store";

export function useSubmitReview(documentId: string) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: async (payload: HITLReviewRequest) => {
      return fetchEnvelope<RecommendationResponse>(`/documents/${documentId}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (data) => {
      // Update recommendation in cache directly
      queryClient.setQueryData(RECOMMENDATION_KEYS.detail(documentId), data);
      
      // Invalidate recommendation and full report queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: RECOMMENDATION_KEYS.detail(documentId) });
      queryClient.invalidateQueries({ queryKey: FULL_REPORT_KEYS.detail(documentId) });
      
      toast.success(t.dashboard?.recommendation?.successReview || "Ulasan berhasil disimpan!");
    },
    onError: (err: any) => {
      const msg = err.message || "Gagal menyimpan ulasan analis.";
      toast.error(msg);
    },
  });
}
