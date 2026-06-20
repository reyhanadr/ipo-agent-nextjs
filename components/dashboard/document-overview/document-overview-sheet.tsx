"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { OverviewContent } from "./overview-content";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/stores/language.store";
import { Eye, ArrowRight } from "lucide-react";

interface DocumentOverviewSheetProps {
  docId: string | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DocumentOverviewSheet({
  docId,
  isOpen,
  onOpenChange,
}: DocumentOverviewSheetProps) {
  const router = useRouter();
  const { t } = useTranslation();

  const handleOpenFullAnalysis = () => {
    if (docId) {
      router.push(`/documents/${docId}`);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="fixed inset-y-0 right-0 left-auto top-0 translate-x-0 translate-y-0 w-full max-w-md h-full rounded-r-none rounded-l-xl border-l border-border/40 p-6 flex flex-col gap-6 overflow-y-auto transition-transform duration-200 ease-out focus:outline-none sm:max-w-md data-open:animate-in data-open:slide-in-from-right data-closed:animate-out data-closed:slide-out-to-right"
        showCloseButton={true}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Document Quick Overview</DialogTitle>
          <DialogDescription>
            Quick summary overview details for the selected document.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex flex-col justify-between h-full pt-4">
          {docId ? (
            <div className="space-y-6 flex-1">
              <OverviewContent docId={docId} />
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground">
              No document selected
            </div>
          )}

          {/* Action button at bottom */}
          {docId && (
            <div className="mt-8 pt-4 border-t border-border/20">
              <Button
                onClick={handleOpenFullAnalysis}
                className="w-full text-xs gap-1.5 cursor-pointer h-10"
              >
                <Eye className="h-4 w-4" />
                <span>
                  {t.mainDashboard?.overview?.openFullAnalysis || "Buka Analisis Lengkap"}
                </span>
                <ArrowRight className="h-3.5 w-3.5 ml-auto" />
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
