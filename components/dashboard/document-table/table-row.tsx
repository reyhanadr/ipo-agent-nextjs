"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { DashboardDocumentItem } from "@/lib/api/schemas";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfidenceMeter } from "@/components/shared/confidence-meter";
import { FileText, Eye, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/stores/language.store";

import { useCompareStore } from "@/lib/stores/compare.store";

interface TableRowProps {
  doc: DashboardDocumentItem;
  onPreviewClick: (docId: string) => void;
}

export function TableRow({ doc, onPreviewClick }: TableRowProps) {
  const router = useRouter();
  const { t, language } = useTranslation();

  const selectedIds = useCompareStore((state) => state.selectedIds);
  const toggleSelection = useCompareStore((state) => state.toggleSelection);
  const isSelected = selectedIds.includes(doc.document_id);
  const isFull = selectedIds.length >= 5;
  const isCompleted = doc.status === "COMPLETED";
  const isDisabled = !isCompleted || (!isSelected && isFull);

  const handleRowClick = () => {
    router.push(`/documents/${doc.document_id}`);
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(language === "id" ? "id-ID" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const formatProcessingTime = (seconds: number | null) => {
    if (seconds === null || seconds === undefined) return "—";
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <tr
      onClick={handleRowClick}
      className="group border-b border-border/40 hover:bg-muted/10 transition-colors cursor-pointer select-none"
    >
      {/* Checkbox column */}
      <td className="px-4 py-4 w-[40px] text-center" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={isSelected}
          disabled={isDisabled}
          onChange={() => toggleSelection(doc.document_id)}
          title={
            !isCompleted
              ? "Hanya dokumen dengan status COMPLETED yang dapat dibandingkan"
              : !isSelected && isFull
              ? t.analytics.compare.maxReached
              : undefined
          }
          className="h-3.5 w-3.5 rounded border-border text-secondary focus:ring-secondary cursor-pointer disabled:cursor-not-allowed"
        />
      </td>

      {/* Filename */}
      <td className="px-6 py-4 max-w-[200px] truncate">
        <div className="flex items-center gap-2.5">
          <FileText className="h-4 w-4 text-muted-foreground group-hover:text-secondary transition-colors shrink-0" />
          <span className="text-xs font-semibold text-foreground truncate" title={doc.filename}>
            {doc.filename}
          </span>
        </div>
      </td>

      {/* Sector */}
      <td className="px-6 py-4">
        <span className="text-xs text-muted-foreground font-medium">
          {doc.sector || "—"}
        </span>
      </td>

      {/* Status Badge */}
      <td className="px-6 py-4">
        <StatusBadge status={doc.status} />
      </td>

      {/* Decision Badge */}
      <td className="px-6 py-4">
        {doc.decision ? (
          <StatusBadge status={doc.decision} />
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </td>

      {/* Confidence */}
      <td className="px-6 py-4 min-w-[120px]">
        {doc.confidence !== null && doc.confidence !== undefined ? (
          <div className="w-full max-w-[100px]">
            <ConfidenceMeter score={doc.confidence} showText={false} />
            <span className="text-[10px] font-mono text-muted-foreground mt-1 block">
              {Math.round(doc.confidence * 100)}%
            </span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </td>

      {/* Anomalies */}
      <td className="px-6 py-4 text-center">
        {doc.anomaly_count > 0 ? (
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-destructive/10 text-destructive text-[11px] font-semibold">
            <AlertCircle className="h-3 w-3 shrink-0" />
            <span>{doc.anomaly_count}</span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">0</span>
        )}
      </td>

      {/* Processing Time */}
      <td className="px-6 py-4">
        <span className="text-xs text-muted-foreground font-mono">
          {formatProcessingTime(doc.processing_seconds)}
        </span>
      </td>

      {/* Created At */}
      <td className="px-6 py-4">
        <span className="text-xs text-muted-foreground">
          {formatDate(doc.created_at)}
        </span>
      </td>

      {/* Actions */}
      <td className="px-6 py-4 text-right">
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation(); // Prevent row click navigation
            onPreviewClick(doc.document_id);
          }}
          className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/20"
          title={t.mainDashboard?.table?.preview || "Pratinjau Dokumen"}
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="sr-only">Preview</span>
        </Button>
      </td>
    </tr>
  );
}
