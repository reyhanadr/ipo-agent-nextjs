import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ChatMessage, Citation } from "../api/schemas";

interface ChatState {
  conversationsByDoc: Record<string, ChatMessage[]>;
  addUserMessage: (docId: string, content: string, msgId: string) => void;
  startAssistantMessage: (docId: string, msgId: string) => void;
  appendToken: (docId: string, msgId: string, token: string) => void;
  finalizeAssistantMessage: (docId: string, msgId: string, content: string, citations: Citation[]) => void;
  setMessageError: (docId: string, msgId: string) => void;
  clearConversation: (docId: string) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      conversationsByDoc: {},

      addUserMessage: (docId, content, msgId) =>
        set((state) => {
          const current = state.conversationsByDoc[docId] || [];
          const newUserMessage: ChatMessage = {
            id: msgId,
            role: "user",
            content,
            status: "complete",
            createdAt: new Date().toISOString(),
          };
          return {
            conversationsByDoc: {
              ...state.conversationsByDoc,
              [docId]: [...current, newUserMessage],
            },
          };
        }),

      startAssistantMessage: (docId, msgId) =>
        set((state) => {
          const current = state.conversationsByDoc[docId] || [];
          const newAssistantMessage: ChatMessage = {
            id: msgId,
            role: "assistant",
            content: "",
            status: "streaming",
            createdAt: new Date().toISOString(),
          };
          return {
            conversationsByDoc: {
              ...state.conversationsByDoc,
              [docId]: [...current, newAssistantMessage],
            },
          };
        }),

      appendToken: (docId, msgId, token) =>
        set((state) => {
          const current = state.conversationsByDoc[docId] || [];
          const updated = current.map((msg): ChatMessage => {
            if (msg.id === msgId) {
              return {
                ...msg,
                content: msg.content + token,
              };
            }
            return msg;
          });
          return {
            conversationsByDoc: {
              ...state.conversationsByDoc,
              [docId]: updated,
            },
          };
        }),

      finalizeAssistantMessage: (docId, msgId, content, citations) =>
        set((state) => {
          const current = state.conversationsByDoc[docId] || [];
          const updated = current.map((msg): ChatMessage => {
            if (msg.id === msgId) {
              return {
                ...msg,
                content,
                citations,
                status: "complete",
              };
            }
            return msg;
          });
          return {
            conversationsByDoc: {
              ...state.conversationsByDoc,
              [docId]: updated,
            },
          };
        }),

      setMessageError: (docId, msgId) =>
        set((state) => {
          const current = state.conversationsByDoc[docId] || [];
          const updated = current.map((msg): ChatMessage => {
            if (msg.id === msgId) {
              return {
                ...msg,
                status: "error",
              };
            }
            return msg;
          });
          return {
            conversationsByDoc: {
              ...state.conversationsByDoc,
              [docId]: updated,
            },
          };
        }),

      clearConversation: (docId) =>
        set((state) => {
          const updatedDocs = { ...state.conversationsByDoc };
          delete updatedDocs[docId];
          return { conversationsByDoc: updatedDocs };
        }),
    }),
    {
      name: "ipo-chat-history",
    }
  )
);
