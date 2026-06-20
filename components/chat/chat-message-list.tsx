import React, { useRef, useEffect } from "react";
import { ChatMessage } from "./chat-message";
import { ChatEmptyState } from "./chat-empty-state";
import type { ChatMessage as ChatMessageType } from "@/lib/api/schemas";

interface ChatMessageListProps {
  messages: ChatMessageType[];
  onSelectSuggestion: (question: string) => void;
  onRetryQuestion: () => void;
}

export function ChatMessageList({
  messages,
  onSelectSuggestion,
  onRetryQuestion,
}: ChatMessageListProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll on new messages or updates to content (e.g. streaming)
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  if (messages.length === 0) {
    return <ChatEmptyState onSelectSuggestion={onSelectSuggestion} />;
  }

  return (
    <div
      ref={containerRef}
      aria-live="polite"
      className="flex-1 overflow-y-auto px-4 py-2 scroll-smooth"
    >
      <div className="max-w-3xl mx-auto divide-y divide-border/40">
        {messages.map((message, index) => {
          const isLast = index === messages.length - 1;
          return (
            <ChatMessage
              key={message.id}
              message={message}
              isLast={isLast}
              onRetry={isLast ? onRetryQuestion : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}
