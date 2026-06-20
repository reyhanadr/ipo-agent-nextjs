import React, { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { User, Cpu, AlertCircle, RotateCcw } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { ChatTypingIndicator } from "./chat-typing-indicator";
import { CitationList } from "./citation-list";
import type { ChatMessage as ChatMessageType } from "@/lib/api/schemas";
import { cn } from "@/lib/utils";

interface ChatMessageProps {
  message: ChatMessageType;
  isLast: boolean;
  onRetry?: () => void;
}

export function ChatMessage({ message, isLast, onRetry }: ChatMessageProps) {
  const { t } = useTranslation();
  const isUser = message.role === "user";
  const isStreaming = message.status === "streaming";
  const isError = message.status === "error";

  // Render components for react-markdown
  const markdownComponents = useMemo(
    () => ({
      p: ({ children }: any) => <p className="mb-2 last:mb-0 leading-relaxed text-xs sm:text-[13px]">{children}</p>,
      ul: ({ children }: any) => <ul className="list-disc pl-4 mb-2 space-y-1 text-xs sm:text-[13px]">{children}</ul>,
      ol: ({ children }: any) => <ol className="list-decimal pl-4 mb-2 space-y-1 text-xs sm:text-[13px]">{children}</ol>,
      li: ({ children }: any) => <li className="text-xs sm:text-[13px]">{children}</li>,
      h1: ({ children }: any) => <h1 className="text-base font-bold mb-2 mt-3 text-foreground font-heading">{children}</h1>,
      h2: ({ children }: any) => <h2 className="text-sm font-semibold mb-2 mt-3 text-foreground font-heading">{children}</h2>,
      h3: ({ children }: any) => <h3 className="text-xs font-semibold mb-1 mt-2 text-foreground font-heading">{children}</h3>,
      strong: ({ children }: any) => <strong className="font-bold text-foreground">{children}</strong>,
      code: ({ children }: any) => (
        <code className="bg-muted px-1 py-0.5 rounded text-[11px] font-mono border border-border text-foreground">
          {children}
        </code>
      ),
      pre: ({ children }: any) => (
        <pre className="bg-muted/80 p-3 rounded-lg border border-border overflow-x-auto text-[11px] font-mono my-2.5 text-foreground">
          {children}
        </pre>
      ),
    }),
    []
  );

  return (
    <div
      className={cn(
        "flex w-full gap-3 py-4 border-b border-border/40 last:border-b-0",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "flex gap-3 max-w-[85%] sm:max-w-[75%]",
          isUser ? "flex-row-reverse" : "flex-row"
        )}
      >
        {/* Avatar Area */}
        <div
          className={cn(
            "h-8 w-8 rounded-full border flex items-center justify-center shrink-0 select-none",
            isUser
              ? "bg-secondary/10 border-secondary/20 text-secondary"
              : "bg-muted border-border text-foreground/80"
          )}
        >
          {isUser ? <User className="h-4 w-4" /> : <Cpu className="h-4 w-4" />}
        </div>

        {/* Content Area */}
        <div className="flex flex-col gap-1">
          {/* Header */}
          <span className="text-[10px] font-semibold text-muted-foreground tracking-wide font-heading">
            {isUser ? t.chat.youLabel : t.chat.aiLabel}
          </span>

          {/* Bubble */}
          <div
            className={cn(
              "rounded-xl px-4 py-3 border text-foreground text-xs sm:text-[13px] leading-relaxed shadow-sm",
              isUser
                ? "bg-secondary/10 border-secondary/20 rounded-tr-none text-foreground"
                : "bg-card border-border rounded-tl-none"
            )}
          >
            {isStreaming && !message.content ? (
              <ChatTypingIndicator />
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none text-foreground break-words">
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents as any}>
                  {message.content}
                </ReactMarkdown>
                {isStreaming && <span className="chat-cursor-blink" aria-hidden="true" />}
              </div>
            )}

            {isError && (
              <div className="flex flex-col gap-2 mt-2 pt-2 border-t border-destructive/20 text-destructive text-xs">
                <div className="flex items-center gap-1.5 font-medium">
                  <AlertCircle className="h-4 w-4" />
                  <span>{t.chat.errorMsg}</span>
                </div>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="flex items-center gap-1 w-max px-2.5 py-1 rounded bg-destructive/10 hover:bg-destructive/15 border border-destructive/20 font-semibold text-[11px] transition-colors"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{t.chat.retryQuestion}</span>
                  </button>
                )}
              </div>
            )}

            {/* Citations list for assistant messages */}
            {!isUser && !isStreaming && message.citations && (
              <CitationList citations={message.citations} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
