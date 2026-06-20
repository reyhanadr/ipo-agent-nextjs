import React from "react";
import { useTranslation } from "@/lib/stores/language.store";
import { CitationCard } from "./citation-card";
import type { Citation } from "@/lib/api/schemas";

interface CitationListProps {
  citations: Citation[];
}

export function CitationList({ citations }: CitationListProps) {
  const { t } = useTranslation();

  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-4 pt-3 border-t border-border">
      <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2.5 select-none">
        {t.chat.sources} ({citations.length})
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {citations.map((citation, index) => (
          <CitationCard
            key={`${citation.source}-${citation.page}-${index}`}
            citation={citation}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
