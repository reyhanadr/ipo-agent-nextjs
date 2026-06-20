"use client";

import React from "react";
import { useDocumentExport } from "@/lib/hooks/use-document-export";
import { Button } from "@/components/ui/button";
import { FileJson, FileText, Download } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";

interface ExportButtonProps {
  docId: string;
}

export function ExportButton({ docId }: ExportButtonProps) {
  const { t } = useTranslation();
  const exportMutation = useDocumentExport();

  const handleExport = (format: "json" | "pdf") => {
    exportMutation.mutate({ docId, format });
  };

  const isPending = exportMutation.isPending;

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={() => handleExport("json")}
        className="text-xs h-8 border-border/40 gap-1.5 cursor-pointer"
      >
        <FileJson className="h-3.5 w-3.5" />
        <span>JSON</span>
      </Button>

      <Button
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={() => handleExport("pdf")}
        className="text-xs h-8 border-border/40 gap-1.5 cursor-pointer"
      >
        <FileText className="h-3.5 w-3.5" />
        <span>PDF</span>
      </Button>
    </div>
  );
}
