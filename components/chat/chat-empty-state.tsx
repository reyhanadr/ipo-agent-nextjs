import React from "react";
import { MessageSquareCode, HelpCircle } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";

interface ChatEmptyStateProps {
  onSelectSuggestion: (question: string) => void;
}

export function ChatEmptyState({ onSelectSuggestion }: ChatEmptyStateProps) {
  const { t } = useTranslation();

  const suggestions = [
    t.chat.suggestedQ1,
    t.chat.suggestedQ2,
    t.chat.suggestedQ3,
  ];

  return (
    <div className="flex flex-col items-center justify-center text-center p-6 sm:p-10 max-w-lg mx-auto my-auto min-h-[350px]">
      <div className="h-12 w-12 rounded-full border border-border bg-muted flex items-center justify-center mb-4 select-none">
        <MessageSquareCode className="h-5 w-5 text-foreground/80" />
      </div>

      <h3 className="text-base font-semibold text-foreground font-heading mb-2">
        {t.chat.emptyTitle}
      </h3>
      <p className="text-xs text-muted-foreground leading-relaxed max-w-sm mb-6">
        {t.chat.emptyDesc}
      </p>

      <div className="w-full flex flex-col gap-2.5">
        {suggestions.map((suggestion, index) => (
          <button
            key={index}
            onClick={() => onSelectSuggestion(suggestion)}
            className="flex items-center gap-2.5 text-left text-xs px-3.5 py-3.5 rounded-lg border border-border bg-card hover:bg-accent/5 hover:border-secondary/35 text-foreground transition-all duration-150 shadow-sm active:scale-[0.99] group"
          >
            <HelpCircle className="h-4 w-4 text-muted-foreground group-hover:text-secondary transition-colors shrink-0" />
            <span className="truncate font-medium">{suggestion}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
