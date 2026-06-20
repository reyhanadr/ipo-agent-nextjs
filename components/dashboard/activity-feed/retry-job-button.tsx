"use client";

import React, { useState } from "react";
import { useRetryDashboardJob } from "@/lib/hooks/use-retry-dashboard-job";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RotateCcw } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";

interface RetryJobButtonProps {
  jobId: string;
}

export function RetryJobButton({ jobId }: RetryJobButtonProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const retryMutation = useRetryDashboardJob();

  const handleRetry = async () => {
    try {
      await retryMutation.mutateAsync(jobId);
      setIsOpen(false);
    } catch (err) {
      // toast is already handled inside mutation hook
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[10px] gap-1 px-2 border-amber-500/20 text-amber-500 hover:bg-amber-500/10 cursor-pointer shrink-0 mt-1"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{t.mainDashboard?.activity?.retryJob || "Retry"}</span>
          </Button>
        }
      />

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {t.mainDashboard?.activity?.confirmRetryTitle || "Retry Ingestion Job?"}
          </DialogTitle>
          <DialogDescription className="text-xs pt-1.5 leading-relaxed">
            {t.mainDashboard?.activity?.confirmRetryDesc ||
              "Are you sure you want to retry the prospectus analysis pipeline? This will restart the parsing and extraction agents."}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2 sm:gap-0 mt-2">
          <Button
            variant="ghost"
            onClick={() => setIsOpen(false)}
            className="text-xs h-8 cursor-pointer"
          >
            {t.mainDashboard?.activity?.cancelBtn || "Batal"}
          </Button>
          <Button
            variant="default"
            onClick={handleRetry}
            disabled={retryMutation.isPending}
            className="text-xs h-8 cursor-pointer"
          >
            {retryMutation.isPending ? "Retrying..." : t.mainDashboard?.activity?.confirmBtn || "Yes, Retry"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
