"use client";

import React from "react";
import { PaginationMeta } from "@/lib/api/schemas";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";

interface TablePaginationProps {
  meta: PaginationMeta | undefined;
  onPageChange: (page: number) => void;
}

export function TablePagination({ meta, onPageChange }: TablePaginationProps) {
  const { t } = useTranslation();

  if (!meta || meta.total_pages <= 1) {
    return null;
  }

  const { page, page_size, total_items, total_pages } = meta;

  const start = total_items === 0 ? 0 : (page - 1) * page_size + 1;
  const end = Math.min(page * page_size, total_items);

  const infoText = t.mainDashboard?.table?.itemsInfo
    ? t.mainDashboard.table.itemsInfo
        .replace("{start}", String(start))
        .replace("{end}", String(end))
        .replace("{total}", String(total_items))
    : `Showing ${start}–${end} of ${total_items} documents`;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-6 border-t border-border/40 bg-card/20 text-xs text-muted-foreground select-none">
      <div>{infoText}</div>
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="h-8 gap-1 pl-2 border-border/40 text-xs hover:bg-muted/30 cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Prev</span>
        </Button>

        <span className="px-3 py-1 font-medium font-mono text-foreground bg-muted/40 border border-border/20 rounded">
          {page} / {total_pages}
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= total_pages}
          className="h-8 gap-1 pr-2 border-border/40 text-xs hover:bg-muted/30 cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
