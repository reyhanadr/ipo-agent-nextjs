import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { exportDocument } from "../api/dashboard.service";
import { useTranslation } from "../stores/language.store";
import { ApiError } from "../api/client";

export function useDocumentExport() {
  const { t } = useTranslation();

  return useMutation({
    mutationFn: ({ docId, format }: { docId: string; format: "json" | "pdf" }) =>
      exportDocument(docId, format),
    onMutate: () => {
      toast.info(t.mainDashboard?.export?.downloading || "Mengunduh laporan...");
    },
    onError: (err: any) => {
      if (err instanceof ApiError && err.httpStatus === 409) {
        toast.error(
          t.mainDashboard?.export?.notCompletedError || "Analisis belum selesai"
        );
      } else {
        toast.error(err.message || "Gagal mengunduh laporan");
      }
    },
  });
}
