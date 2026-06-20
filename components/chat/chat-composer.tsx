import React, { useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SendHorizontal, StopCircle } from "lucide-react";
import { useTranslation } from "@/lib/stores/language.store";
import { AskQuestionRequestSchema, type AskQuestionRequest } from "@/lib/api/schemas";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ChatComposerProps {
  onSubmit: (question: string) => void;
  onCancel: () => void;
  isLoading: boolean; // true if retrieving or generating
  disabled?: boolean; // e.g. document not finished processing
}

export function ChatComposer({
  onSubmit,
  onCancel,
  isLoading,
  disabled = false,
}: ChatComposerProps) {
  const { t } = useTranslation();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid },
  } = useForm<AskQuestionRequest>({
    resolver: zodResolver(AskQuestionRequestSchema),
    defaultValues: {
      question: "",
    },
    mode: "onChange",
  });

  const questionValue = watch("question") || "";

  // Handle Enter (submit) and Shift+Enter (newline)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, submitFn: () => void) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (isValid && !isLoading && !disabled) {
        submitFn();
      }
    }
  };

  const handleFormSubmit = (data: AskQuestionRequest) => {
    onSubmit(data.question.trim());
    reset({ question: "" });
    // Focus back on textarea
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 50);
  };

  return (
    <div className="border-t border-border bg-card p-4 shadow-inner">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="max-w-3xl mx-auto space-y-2">
        <div
          className={cn(
            "relative flex items-end gap-2 border border-border rounded-xl bg-background p-1.5 transition-all focus-within:ring-2 focus-within:ring-secondary/30 focus-within:border-secondary/70",
            disabled ? "opacity-75 bg-muted/30 cursor-not-allowed" : ""
          )}
        >
          <Controller
            name="question"
            control={control}
            render={({ field }) => (
              <textarea
                {...field}
                ref={(e) => {
                  field.ref(e);
                  textareaRef.current = e;
                }}
                disabled={disabled}
                placeholder={disabled ? t.chat.notCompletedDesc : t.chat.placeholder}
                onKeyDown={(e) => handleKeyDown(e, handleSubmit(handleFormSubmit))}
                rows={2}
                className="flex-1 resize-none bg-transparent border-0 px-3 py-2 text-xs sm:text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0 disabled:opacity-50 min-h-[50px] max-h-[160px]"
              />
            )}
          />

          <div className="flex items-center gap-1.5 shrink-0 self-center pr-1.5">
            {isLoading ? (
              <Button
                type="button"
                size="icon"
                variant="destructive"
                onClick={onCancel}
                className="h-8 w-8 rounded-lg shrink-0 flex items-center justify-center cursor-pointer"
                title="Batal / Hentikan"
              >
                <StopCircle className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                disabled={!isValid || disabled}
                className="h-8 w-8 rounded-lg shrink-0 flex items-center justify-center bg-secondary hover:bg-secondary/90 text-secondary-foreground cursor-pointer disabled:cursor-not-allowed"
              >
                <SendHorizontal className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Info Footer: Error messages, Char count & Disclaimer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-1 select-none text-[10px] text-muted-foreground leading-normal">
          {errors.question ? (
            <span className="text-destructive font-semibold">
              {errors.question.message}
            </span>
          ) : (
            <span>{t.chat.disclaimer}</span>
          )}

          <div className="flex items-center justify-between sm:justify-end gap-4">
            <span
              className={cn(
                "font-mono font-bold text-muted-foreground/80",
                questionValue.length > 900 ? "text-destructive" : ""
              )}
            >
              {questionValue.length}/1000
            </span>
          </div>
        </div>
      </form>
    </div>
  );
}
