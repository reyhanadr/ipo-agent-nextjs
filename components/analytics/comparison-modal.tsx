"use client";

import React from "react";
import { useTranslation } from "@/lib/stores/language.store";
import { useCompareStore } from "@/lib/stores/compare.store";
import { useCompareDocuments } from "@/lib/hooks/use-compare-documents";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ComparisonTable } from "./comparison-table";
import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ComparisonModal() {
  const { t } = useTranslation();
  const { selectedIds, isModalOpen, closeModal } = useCompareStore();

  const { data, isLoading, isError, refetch } = useCompareDocuments(selectedIds);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      closeModal();
    }
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-4xl max-w-[95%] w-full overflow-hidden flex flex-col max-h-[85vh] p-6 bg-card border border-border">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-lg font-bold text-foreground">
            {t.analytics.compare.modalTitle}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t.analytics.description}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto min-h-[300px] py-2">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-[300px] space-y-3">
              <Loader2 className="h-8 w-8 text-secondary animate-spin" />
              <span className="text-xs text-muted-foreground">
                {t.analytics.chart.loading}
              </span>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center h-[300px] space-y-4 text-center">
              <div className="p-3 rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                Gagal memuat perbandingan dokumen
              </p>
              <Button size="sm" onClick={() => refetch()}>
                {t.analytics.chart.retry}
              </Button>
            </div>
          ) : data ? (
            <ComparisonTable data={data} />
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <span className="text-xs text-muted-foreground">
                {t.analytics.chart.noData}
              </span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
