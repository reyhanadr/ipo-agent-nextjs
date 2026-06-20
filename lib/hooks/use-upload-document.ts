import { useMutation } from "@tanstack/react-query";
import { useUploadStore } from "../stores/upload.store";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DocumentUploadResponseData } from "../api/schemas";
import { useTranslation } from "../stores/language.store";

export function useUploadDocument() {
  const router = useRouter();
  const { t } = useTranslation();
  const { setStatus, setError, setProgress, setUploadResult } = useUploadStore();

  return useMutation({
    mutationFn: async (file: File) => {
      setStatus("UPLOADING");
      setProgress(0);
      setError(null);

      const formData = new FormData();
      formData.append("file", file);

      return new Promise<DocumentUploadResponseData>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        // Client targets same-origin BFF endpoint
        xhr.open("POST", "/api/bff/documents");

        // Track upload progress
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percentage = Math.round((event.loaded / event.total) * 100);
            // Limit to 99% during transfer, 100% when backend finishes processing
            setProgress(Math.min(percentage, 99));
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              if (response.status === "success") {
                setProgress(100);
                resolve(response.data);
              } else {
                reject(new Error(response.error?.message || t.upload.uploadError));
              }
            } catch (err) {
              reject(new Error(t.errors.unknown));
            }
          } else {
            try {
              const response = JSON.parse(xhr.responseText);
              reject(new Error(response.error?.message || `${t.upload.uploadError} (${xhr.status})`));
            } catch (err) {
              reject(new Error(`${t.upload.uploadError} (${xhr.status})`));
            }
          }
        };

        xhr.onerror = () => {
          reject(new Error(t.upload.uploadError + ": Koneksi terputus"));
        };

        xhr.send(formData);
      });
    },
    onSuccess: (data) => {
      setStatus("QUEUED");
      setUploadResult(data.document_id, data.job_id);
      
      // Show appropriate message based on duplicate/new state
      if (data.message && (data.message.toLowerCase().includes("duplicate") || data.message.toLowerCase().includes("exist"))) {
        toast.info(t.upload.duplicateMessage || data.message);
      } else {
        toast.success(t.upload.successMessage || data.message);
      }

      // Redirect to the document page
      router.push(`/documents/${data.document_id}`);
    },
    onError: (error: any) => {
      setStatus("UPLOAD_ERROR");
      const errorMessage = error.message || t.upload.uploadError;
      setError(errorMessage);
      toast.error(errorMessage);
    },
  });
}
