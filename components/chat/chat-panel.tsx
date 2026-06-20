import React, { useState } from "react";
import { Trash2, AlertTriangle } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { useChatStore } from "@/lib/stores/chat.store";
import { useAskDocument } from "@/lib/hooks/use-ask-document";
import { ChatMessageList } from "./chat-message-list";
import { ChatComposer } from "./chat-composer";
import { Button } from "@/components/ui/button";

import type { ChatMessage } from "@/lib/api/schemas";

const EMPTY_MESSAGES: ChatMessage[] = [];

interface ChatPanelProps {
  documentId: string;
  isDocumentReady: boolean;
}

export function ChatPanel({ documentId, isDocumentReady }: ChatPanelProps) {
  const { t } = useTranslation();
  const messages = useChatStore((state) => state.conversationsByDoc[documentId] || EMPTY_MESSAGES);
  const clearConversation = useChatStore((state) => state.clearConversation);

  const {
    ragState,
    submitQuestion,
    retryLast,
    cancelGeneration,
  } = useAskDocument(documentId);

  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const isGenerating =
    ragState === "SUBMITTED" ||
    ragState === "RETRIEVING" ||
    ragState === "GENERATING";

  const handleClearHistory = () => {
    clearConversation(documentId);
    setShowClearConfirm(false);
  };

  return (
    <div className="flex flex-col h-full bg-background border border-border rounded-xl overflow-hidden shadow-sm">
      {/* Chat Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card select-none shrink-0">
        <div className="space-y-0.5">
          <h2 className="text-sm font-bold text-foreground font-heading">
            {t.chat.title}
          </h2>
          <p className="text-[10px] text-muted-foreground font-medium">
            {t.chat.historyDisclaimer}
          </p>
        </div>

        {messages.length > 0 && (
          <div className="relative">
            {showClearConfirm ? (
              <div className="flex items-center gap-1 bg-background border border-border p-1 rounded-lg shadow-sm animate-in fade-in-50 zoom-in-95 duration-150">
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={handleClearHistory}
                  className="h-7 px-2 text-[10px] font-bold cursor-pointer"
                >
                  Ya
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowClearConfirm(false)}
                  className="h-7 px-2 text-[10px] font-semibold cursor-pointer"
                >
                  Batal
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowClearConfirm(true)}
                className="h-8 px-2 text-[11px] font-semibold text-muted-foreground hover:text-destructive flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t.chat.clearHistory}</span>
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Document Ingestion Warning Banner if not ready */}
      {!isDocumentReady && (
        <div className="bg-destructive/10 border-b border-destructive/20 px-4 py-2.5 flex items-center gap-2 text-xs text-destructive font-medium select-none shrink-0">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{t.chat.notCompletedDesc}</span>
        </div>
      )}

      {/* Message List */}
      <ChatMessageList
        messages={messages}
        onSelectSuggestion={submitQuestion}
        onRetryQuestion={retryLast}
      />

      {/* Input Composer */}
      <ChatComposer
        onSubmit={submitQuestion}
        onCancel={cancelGeneration}
        isLoading={isGenerating}
        disabled={!isDocumentReady}
      />
    </div>
  );
}
