import { create } from "zustand";

export type UploadStatus =
  | "IDLE"
  | "VALIDATING"
  | "UPLOADING"
  | "QUEUED"
  | "VALIDATION_ERROR"
  | "UPLOAD_ERROR";

interface UploadState {
  status: UploadStatus;
  error: string | null;
  progress: number;
  file: File | null;
  documentId: string | null;
  jobId: string | null;
  setStatus: (status: UploadStatus) => void;
  setError: (error: string | null) => void;
  setProgress: (progress: number) => void;
  setFile: (file: File | null) => void;
  setUploadResult: (documentId: string | null, jobId: string | null) => void;
  reset: () => void;
}

export const useUploadStore = create<UploadState>((set) => ({
  status: "IDLE",
  error: null,
  progress: 0,
  file: null,
  documentId: null,
  jobId: null,

  setStatus: (status) => set({ status }),
  setError: (error) => set({ error }),
  setProgress: (progress) => set({ progress }),
  setFile: (file) => set({ file }),
  setUploadResult: (documentId, jobId) => set({ documentId, jobId }),
  
  reset: () =>
    set({
      status: "IDLE",
      error: null,
      progress: 0,
      file: null,
      documentId: null,
      jobId: null,
    }),
}));
