"use client";

import React, { useRef, useState } from "react";
import { useUploadStore } from "@/lib/stores/upload.store";
import { useUploadDocument } from "@/lib/hooks/use-upload-document";
import { useTranslation } from "@/lib/stores/language.store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Upload, FileText, AlertCircle, RefreshCw, X, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function DropzoneCard() {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const {
    status,
    error,
    progress,
    file,
    setStatus,
    setError,
    setFile,
    reset,
  } = useUploadStore();

  const { mutate: uploadFile, isPending } = useUploadDocument();

  // Format file size helper
  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  // Main file processing & validation logic
  const processFile = (selectedFile: File) => {
    setStatus("VALIDATING");
    setError(null);
    setFile(selectedFile);

    // Validate type (must be PDF)
    if (selectedFile.type !== "application/pdf") {
      setStatus("VALIDATION_ERROR");
      setError(t.errors.invalidType);
      return;
    }

    // Validate size (max 50 MB)
    const maxSizeBytes = 50 * 1024 * 1024;
    if (selectedFile.size > maxSizeBytes) {
      setStatus("VALIDATION_ERROR");
      setError(t.errors.tooLarge);
      return;
    }

    // Lulus validasi -> Upload
    setStatus("UPLOADING");
    uploadFile(selectedFile);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleCancel = () => {
    reset();
  };

  return (
    <Card className="w-full max-w-xl mx-auto border-border/40 bg-card/65 backdrop-blur-md shadow-2xl relative overflow-hidden">
      <CardHeader className="text-center pb-4">
        <CardTitle className="text-2xl font-bold font-heading text-foreground">
          {t.upload.title}
        </CardTitle>
        <CardDescription className="text-muted-foreground text-sm">
          {t.upload.requirements}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6">
        <AnimatePresence mode="wait">
          {/* STATE: IDLE / Dragging */}
          {(status === "IDLE" || status === "VALIDATING") && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={handleBrowseClick}
                className={cn(
                  "border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-300",
                  isDragActive
                    ? "border-secondary bg-secondary/10 scale-[1.01]"
                    : "border-border hover:border-secondary/60 hover:bg-muted/10",
                  status === "VALIDATING" && "pointer-events-none opacity-50"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                
                <div className="p-4 bg-muted/30 rounded-full text-secondary animate-float">
                  <Upload className="h-8 w-8" />
                </div>

                <div className="text-center space-y-1">
                  <p className="text-sm font-semibold text-foreground">
                    {t.upload.description}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PDF (Max. 50 MB)
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* STATE: UPLOADING */}
          {status === "UPLOADING" && (
            <motion.div
              key="uploading"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6 py-4"
            >
              <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/20 border border-border/30">
                <div className="p-3 bg-secondary/10 rounded-lg text-secondary">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {file?.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {file ? formatBytes(file.size) : ""}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-muted-foreground">
                  <span>{progress < 99 ? t.upload.uploading : t.upload.processing}</span>
                  <span className="font-mono text-secondary">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  className="gap-2 border-border/40 hover:bg-muted/30 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                  {t.common.cancel}
                </Button>
              </div>
            </motion.div>
          )}

          {/* STATE: QUEUED (Success redirection) */}
          {status === "QUEUED" && (
            <motion.div
              key="queued"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center justify-center text-center py-6 space-y-4"
            >
              <div className="p-4 bg-accent/10 rounded-full text-accent border border-accent/20">
                <CheckCircle className="h-10 w-10 text-emerald-500 animate-glow" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-foreground">
                  {t.common.success}
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  {t.upload.successMessage}
                </p>
              </div>
              <LoaderCircle className="h-5 w-5 animate-spin text-secondary" />
            </motion.div>
          )}

          {/* STATE: ERROR (Validation or Upload Error) */}
          {(status === "VALIDATION_ERROR" || status === "UPLOAD_ERROR") && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6 py-4"
            >
              <div className="flex items-start gap-4 p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                <div className="p-2 bg-destructive/15 rounded text-destructive mt-0.5">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-destructive">
                    {status === "VALIDATION_ERROR"
                      ? t.upload.validationError
                      : t.upload.uploadError}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {error || t.errors.unknown}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  className="border-border/40 hover:bg-muted/30 text-muted-foreground hover:text-foreground"
                >
                  {t.common.cancel}
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    if (file) {
                      processFile(file);
                    } else {
                      reset();
                    }
                  }}
                  className="bg-secondary text-secondary-foreground hover:bg-secondary/90 gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t.common.retry}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

// Simple internal loader icon since we don't have lucide's LoaderCircle in old lucide versions, fallback to Loader2
function LoaderCircle(props: React.SVGProps<SVGSVGElement>) {
  return <RefreshCw className={cn("animate-spin", props.className)} {...props} />;
}
