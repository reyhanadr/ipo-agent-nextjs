import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { SourcePageChip } from "../shared/source-page-chip";
import { useTranslation } from "@/lib/stores/language.store";
import type { Citation } from "@/lib/api/schemas";
import { cn } from "@/lib/utils";

interface CitationCardProps {
  citation: Citation;
  index: number;
}

export function CitationCard({ citation, index }: CitationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useTranslation();

  return (
    <div className="group border border-border bg-card hover:bg-accent/5 rounded-lg p-3 transition-colors text-xs shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-mono text-[10px] text-muted-foreground bg-muted border border-border px-1.5 py-0.5 rounded select-none">
            [{index + 1}]
          </span>
          <span className="font-medium text-foreground truncate max-w-[140px] sm:max-w-[200px]" title={citation.source}>
            {citation.source}
          </span>
        </div>

        {citation.page !== null && (
          <SourcePageChip page={citation.page} />
        )}
      </div>

      <div className="relative font-mono text-[11px] leading-relaxed text-muted-foreground bg-muted/40 p-2 rounded border border-border/40">
        <p
          className={cn(
            "transition-all duration-200 whitespace-pre-wrap break-words",
            expanded ? "line-clamp-none" : "line-clamp-2"
          )}
        >
          {citation.content_snippet}
        </p>

        {citation.content_snippet.length > 80 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-0.5 mt-1.5 text-[10px] font-semibold text-secondary hover:text-secondary/80 transition-colors"
          >
            {expanded ? (
              <>
                <span>{t.chat.showLess}</span>
                <ChevronUp className="h-3 w-3" />
              </>
            ) : (
              <>
                <span>{t.chat.showMore}</span>
                <ChevronDown className="h-3 w-3" />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
