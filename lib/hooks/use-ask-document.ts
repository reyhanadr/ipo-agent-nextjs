import { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { useTranslation } from "../stores/language.store";
import { useChatStore } from "../stores/chat.store";
import { jsonTypewriter } from "../api/ask-transport";

export type RAGState =
  | "READY"
  | "SUBMITTED"
  | "RETRIEVING"
  | "GENERATING"
  | "ANSWERED"
  | "NO_RESULTS"
  | "ERROR";

export function useAskDocument(docId: string | null) {
  const { t } = useTranslation();
  const [ragState, setRagState] = useState<RAGState>("READY");
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);

  const addUserMessage = useChatStore((state) => state.addUserMessage);
  const startAssistantMessage = useChatStore((state) => state.startAssistantMessage);
  const appendToken = useChatStore((state) => state.appendToken);
  const finalizeAssistantMessage = useChatStore((state) => state.finalizeAssistantMessage);
  const setMessageError = useChatStore((state) => state.setMessageError);

  const abortControllerRef = useRef<AbortController | null>(null);
  const isGeneratingRef = useRef<boolean>(false);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const cancelGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setRagState("READY");
    isGeneratingRef.current = false;
  }, []);

  const submitQuestion = useCallback(
    async (question: string) => {
      if (!docId) {
        toast.error("Document ID tidak tersedia");
        return;
      }

      // Cancel any active process
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;
      setLastQuestion(question);
      setRagState("SUBMITTED");
      isGeneratingRef.current = false;

      const userMsgId = crypto.randomUUID();
      const assistantMsgId = crypto.randomUUID();

      // Add user message
      addUserMessage(docId, question, userMsgId);

      // Start assistant message (status: streaming)
      startAssistantMessage(docId, assistantMsgId);
      setRagState("RETRIEVING");

      try {
        const data = await jsonTypewriter(
          docId,
          question,
          (token) => {
            if (!isGeneratingRef.current) {
              isGeneratingRef.current = true;
              setRagState("GENERATING");
            }
            appendToken(docId, assistantMsgId, token);
          },
          controller.signal
        );

        finalizeAssistantMessage(docId, assistantMsgId, data.answer, data.citations);

        if (!data.answer && (!data.citations || data.citations.length === 0)) {
          setRagState("NO_RESULTS");
        } else {
          setRagState("ANSWERED");
        }
      } catch (err: any) {
        // If it was aborted by user or another submit, ignore
        if (err.name === "AbortError" || controller.signal.aborted) {
          return;
        }

        console.error("RAG Error:", err);
        setMessageError(docId, assistantMsgId);
        setRagState("ERROR");
        toast.error(err.message || t.chat.errorMsg);
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    },
    [
      docId,
      addUserMessage,
      startAssistantMessage,
      appendToken,
      finalizeAssistantMessage,
      setMessageError,
      t.chat.errorMsg,
    ]
  );

  const retryLast = useCallback(() => {
    if (lastQuestion) {
      submitQuestion(lastQuestion);
    }
  }, [lastQuestion, submitQuestion]);

  return {
    ragState,
    submitQuestion,
    retryLast,
    cancelGeneration,
    lastQuestion,
  };
}
