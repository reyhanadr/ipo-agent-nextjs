"use client";

import React from "react";
import Link from "next/link";
import { FolderOpen, Upload } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useTranslation } from "@/lib/stores/language.store";
import { cn } from "@/lib/utils";

interface TableEmptyProps {
  hasFilters: boolean;
  onResetFilters?: () => void;
}

export function TableEmpty({ hasFilters, onResetFilters }: TableEmptyProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center text-center p-12 border border-dashed border-border/60 rounded-xl bg-muted/5 min-h-[300px]">
      <div className="p-3.5 rounded-full bg-muted/20 border border-border/40 text-muted-foreground mb-4">
        <FolderOpen className="h-6 w-6" />
      </div>

      <h4 className="font-heading font-semibold text-base text-foreground mb-2">
        {hasFilters
          ? t.mainDashboard?.table?.emptyTitle || "Dokumen Tidak Ditemukan"
          : "Belum Ada Dokumen"}
      </h4>

      <p className="text-xs text-muted-foreground max-w-sm mb-6 leading-relaxed">
        {hasFilters
          ? t.mainDashboard?.table?.emptyDesc ||
            "Tidak ada dokumen IPO yang cocok dengan filter saat ini."
          : "Unggah dokumen prospektus IPO pertama Anda untuk memulai ekstraksi data AI multi-agent."}
      </p>

      {hasFilters ? (
        onResetFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="text-xs border-border/40 hover:bg-muted/30"
          >
            {t.mainDashboard?.table?.resetAll || "Reset Semua Filter"}
          </Button>
        )
      ) : (
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "default", size: "sm" }),
            "text-xs gap-1.5 cursor-pointer"
          )}
        >
          <Upload className="h-3.5 w-3.5" />
          <span>
            {t.mainDashboard?.table?.uploadCta || "Unggah Dokumen Pertama"}
          </span>
        </Link>
      )}
    </div>
  );
}
