"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { CompareResult, CompareDocumentItem } from "@/lib/api/schemas";
import { formatNumber, formatMultiplier, formatPercent, formatRupiah } from "@/lib/utils/chart-formatters";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/status-badge";

interface ComparisonTableProps {
  data: CompareResult;
}

export function ComparisonTable({ data }: ComparisonTableProps) {
  const { t } = useTranslation();
  const { documents, comparison_dimensions } = data;

  // Helper to calculate best/worst for numeric keys
  const getHighlights = (key: string, lowerIsBetter: boolean) => {
    const values = documents
      .map((d) => d[key as keyof CompareDocumentItem])
      .filter((v) => v !== null && v !== undefined && typeof v === "number") as number[];

    if (values.length < 2) return { best: null, worst: null };

    const min = Math.min(...values);
    const max = Math.max(...values);

    // If min === max, don't highlight everything
    if (min === max) return { best: null, worst: null };

    return {
      best: lowerIsBetter ? min : max,
      worst: lowerIsBetter ? max : min,
    };
  };

  // Pre-calculate benchmarks for highlighting
  const benchmarks: Record<string, { best: number | null; worst: number | null }> = {
    per: getHighlights("per", true),
    pbv: getHighlights("pbv", true),
    der: getHighlights("der", true),
    market_cap: getHighlights("market_cap", false),
    confidence: getHighlights("confidence", false),
    anomaly_count: getHighlights("anomaly_count", true),
  };

  // Formatter mapping for each dimension
  const formatCell = (key: string, value: any, doc: CompareDocumentItem) => {
    if (value === null || value === undefined) return "—";

    switch (key) {
      case "per":
        return formatMultiplier(value);
      case "pbv":
        return formatMultiplier(value);
      case "der":
        return `${formatNumber(value, 2)}%`;
      case "market_cap":
        return formatRupiah(value);
      case "confidence":
        return formatPercent(value);
      case "decision":
        return (
          <StatusBadge status={value} className="text-[10px] py-0 px-2 font-semibold select-none" />
        );
      case "anomaly_count":
        return (
          <span className={cn(value > 0 && "text-amber-500 font-semibold font-mono")}>
            {value}
          </span>
        );
      default:
        return String(value);
    }
  };

  // Highlighting checker
  const getCellHighlightClass = (key: string, value: any) => {
    if (value === null || value === undefined || typeof value !== "number") return "";

    const benchmark = benchmarks[key];
    if (!benchmark) return "";

    if (value === benchmark.best) {
      return "text-accent font-bold bg-accent/5 dark:bg-accent/10";
    }
    if (value === benchmark.worst) {
      return "text-destructive font-bold bg-destructive/5 dark:bg-destructive/10";
    }

    return "";
  };

  return (
    <div className="w-full overflow-x-auto border border-border/40 rounded-lg select-none">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-border bg-muted/20">
            <th className="p-3 text-xs font-semibold text-muted-foreground w-[180px]">
              Dimension
            </th>
            {documents.map((doc) => (
              <th
                key={doc.document_id}
                className="p-3 text-xs font-semibold text-foreground max-w-[200px]"
              >
                <div className="flex flex-col gap-1">
                  <span className="truncate block font-bold" title={doc.filename}>
                    {doc.filename}
                  </span>
                  <Link
                    href={`/documents/${doc.document_id}`}
                    className="text-[10px] text-secondary hover:underline flex items-center gap-0.5"
                  >
                    <span>{t.analytics.compare.viewDetail}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {comparison_dimensions.map((dim) => {
            const labelKey = dim as keyof typeof t.analytics.compare.dimensions;
            const dimensionLabel = t.analytics.compare.dimensions[labelKey] || dim;

            return (
              <tr key={dim} className="hover:bg-muted/10 transition-colors">
                <td className="p-3 text-xs font-medium text-muted-foreground bg-muted/5">
                  {dimensionLabel}
                </td>
                {documents.map((doc) => {
                  const rawVal = doc[dim as keyof CompareDocumentItem];
                  const formatted = formatCell(dim, rawVal, doc);
                  const highlightClass = getCellHighlightClass(dim, rawVal);

                  return (
                    <td
                      key={doc.document_id}
                      className={cn("p-3 text-xs font-mono tabular-nums text-foreground", highlightClass)}
                    >
                      {formatted}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
