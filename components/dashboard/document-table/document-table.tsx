"use client";

import React from "react";
import { useDashboardDocuments } from "@/lib/hooks/use-dashboard-documents";
import { useDashboardParams } from "@/lib/hooks/use-dashboard-params";
import { TableRow } from "./table-row";
import { TableSkeleton } from "./table-skeleton";
import { TableEmpty } from "./table-empty";
import { TableToolbar } from "./table-toolbar";
import { TablePagination } from "./table-pagination";
import { useTranslation } from "@/lib/stores/language.store";
import { ArrowUpDown, ArrowUp, ArrowDown, RefreshCw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DocumentTableProps {
  onPreviewClick: (docId: string) => void;
}

export function DocumentTable({ onPreviewClick }: DocumentTableProps) {
  const { t } = useTranslation();
  const [filters, setFilters] = useDashboardParams();

  // Fetch documents from TanStack Query
  const {
    data,
    isLoading,
    isError,
    refetch,
    isPlaceholderData,
  } = useDashboardDocuments(filters);

  const documents = data?.documents || [];
  const meta = data?.meta;

  const handleSort = (field: string) => {
    if (filters.sort_by === field) {
      setFilters({ sort_dir: filters.sort_dir === "asc" ? "desc" : "asc" });
    } else {
      setFilters({ sort_by: field, sort_dir: "desc" });
    }
  };

  const renderSortIcon = (field: string) => {
    if (filters.sort_by !== field) {
      return <ArrowUpDown className="ml-1.5 h-3.5 w-3.5 text-muted-foreground/45 group-hover:text-muted-foreground/80 transition-colors shrink-0" />;
    }
    return filters.sort_dir === "asc" ? (
      <ArrowUp className="ml-1.5 h-3.5 w-3.5 text-secondary shrink-0" />
    ) : (
      <ArrowDown className="ml-1.5 h-3.5 w-3.5 text-secondary shrink-0" />
    );
  };

  const headers = [
    { label: t.mainDashboard?.table?.filename || "Nama File", key: "filename" },
    { label: t.mainDashboard?.table?.sector || "Sektor", key: "sector" },
    { label: t.mainDashboard?.table?.status || "Status", key: "status" },
    { label: t.mainDashboard?.table?.decision || "Keputusan", key: "decision" },
    { label: t.mainDashboard?.table?.confidence || "Keyakinan", key: "confidence" },
    { label: t.mainDashboard?.table?.anomalyCount || "Anomali", key: "anomaly_count" },
    { label: t.mainDashboard?.table?.processTime || "Waktu Proses", key: "processing_seconds" },
    { label: t.mainDashboard?.table?.createdAt || "Tanggal", key: "created_at" },
  ];

  const hasActiveFilters = [
    filters.status,
    filters.sector,
    filters.decision,
    filters.fairness_flag,
    filters.date_from,
    filters.date_to,
    filters.search,
  ].some(Boolean);

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div>
        <h2 className="font-heading font-bold text-lg tracking-tight text-foreground">
          {t.mainDashboard?.table?.title || "Indeks Dokumen Prospektus"}
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Daftar seluruh dokumen yang diunggah beserta hasil analisis.
        </p>
      </div>

      {/* Toolbar & Filters */}
      <TableToolbar filters={filters} onChange={setFilters} />

      {/* Table Container Card */}
      <div className="bg-card border border-border/40 rounded-xl overflow-hidden">
        {isError ? (
          <div className="flex flex-col items-center justify-center text-center p-12 text-destructive min-h-[300px]">
            <AlertTriangle className="h-8 w-8 text-destructive mb-3" />
            <h4 className="font-heading font-semibold text-sm mb-1">
              {t.mainDashboard?.table?.errorMsg || "Gagal memuat daftar dokumen."}
            </h4>
            <p className="text-xs text-destructive/80 max-w-xs mb-4 leading-relaxed">
              Koneksi gagal atau server bermasalah.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="border-destructive/20 text-destructive hover:bg-destructive/10 text-xs shrink-0 gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t.mainDashboard?.table?.retry || "Coba Lagi"}</span>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse table-auto [&_th]:px-3 [&_td]:px-3 [&_th]:h-9 [&_td]:h-10 [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4">
              <thead>
                <tr className="border-b border-border/40 bg-muted/20 text-xs font-semibold text-muted-foreground select-none">
                  <th className="w-[40px]" />
                  {headers.map((h) => (
                    <th
                      key={h.key}
                      onClick={() => handleSort(h.key)}
                      className="group hover:text-foreground cursor-pointer transition-colors"
                    >
                      <div className="flex items-center">
                        <span>{h.label}</span>
                        {renderSortIcon(h.key)}
                      </div>
                    </th>
                  ))}
                  <th className="text-right w-[80px]">
                    {t.mainDashboard?.table?.actions || "Aksi"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={headers.length + 2} className="p-0">
                      <TableSkeleton />
                    </td>
                  </tr>
                ) : documents.length === 0 ? (
                  <tr>
                    <td colSpan={headers.length + 2} className="p-0">
                      <TableEmpty
                        hasFilters={hasActiveFilters}
                        onResetFilters={() =>
                          setFilters({
                            status: undefined,
                            sector: undefined,
                            decision: undefined,
                            fairness_flag: undefined,
                            search: undefined,
                            date_from: undefined,
                            date_to: undefined,
                            page: 1,
                          })
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  documents.map((doc) => (
                    <TableRow
                      key={doc.document_id}
                      doc={doc}
                      onPreviewClick={onPreviewClick}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {!isLoading && !isError && (
          <TablePagination
            meta={meta}
            onPageChange={(page) => setFilters({ page })}
          />
        )}
      </div>
    </div>
  );
}
