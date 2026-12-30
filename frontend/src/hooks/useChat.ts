import { useCallback, useEffect, useMemo, useState } from 'react';
import { askQuestion, RagApiError } from '../services/ragService';
import type { ChatMessage, Conversation } from '../types/api';

const STORAGE_KEY = 'nimbus_rag_conversations_v1';

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function buildTitle(question: string): string {
  const cleaned = question.trim().replace(/\s+/g, ' ');
  return cleaned.length > 48 ? `${cleaned.slice(0, 48)}…` : cleaned;
}

function loadConversations(): Conversation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Conversation[];
  } catch {
    return [];
  }
}

export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadConversations()
  );
  const [activeId, setActiveId] = useState<string | null>(() => {
    const initial = loadConversations();
    return initial[0]?.id ?? null;
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // Ignore storage quota errors
    }
  }, [conversations]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId]
  );

  const startNewChat = useCallback(() => {
    setActiveId(null);
  }, []);

  const selectConversation = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const next = prev.filter((c) => c.id !== id);
        if (activeId === id) {
          setActiveId(next[0]?.id ?? null);
        }
        return next;
      });
    },
    [activeId]
  );

  const clearAllConversations = useCallback(() => {
    setConversations([]);
    setActiveId(null);
  }, []);

  const sendMessage = useCallback(
    async (question: string) => {
      const trimmed = question.trim();
      if (!trimmed || isLoading) return;

      const now = new Date().toISOString();
      const userMessage: ChatMessage = {
        id: createId(),
        role: 'user',
        content: trimmed,
        timestamp: now,
        status: 'sent',
      };

      let targetId = activeId;
      if (!targetId) {
        const newConv: Conversation = {
          id: createId(),
          title: buildTitle(trimmed),
          createdAt: now,
          updatedAt: now,
          messages: [userMessage],
        };
        targetId = newConv.id;
        setConversations((prev) => [newConv, ...prev]);
        setActiveId(targetId);
      } else {
        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === targetId
              ? {
                  ...conv,
                  updatedAt: now,
                  messages: [...conv.messages, userMessage],
                }
              : conv
          )
        );
      }

      setIsLoading(true);
      try {
        const result = await askQuestion(trimmed);
        const assistantMessage: ChatMessage = {
          id: createId(),
          role: 'assistant',
          content: result.answer,
          sources: result.sources,
          timestamp: new Date().toISOString(),
          status: 'sent',
        };
        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === targetId
              ? {
                  ...conv,
                  updatedAt: assistantMessage.timestamp,
                  messages: [...conv.messages, assistantMessage],
                }
              : conv
          )
        );
      } catch (err) {
        const errorText =
          err instanceof RagApiError
            ? err.message
            : 'An unexpected error occurred while contacting the backend.';
        const errorMessage: ChatMessage = {
          id: createId(),
          role: 'assistant',
          content: errorText,
          timestamp: new Date().toISOString(),
          status: 'error',
          errorMessage: trimmed,
        };
        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === targetId
              ? {
                  ...conv,
                  updatedAt: errorMessage.timestamp,
                  messages: [...conv.messages, errorMessage],
                }
              : conv
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [activeId, isLoading]
  );

  const retryMessage = useCallback(
    async (errorMessageId: string, originalQuestion: string) => {
      if (isLoading || !activeId) return;
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeId
            ? {
                ...conv,
                messages: conv.messages.filter((m) => m.id !== errorMessageId),
              }
            : conv
        )
      );
      await sendMessage(originalQuestion);
    },
    [activeId, isLoading, sendMessage]
  );

  return {
    conversations,
    activeConversation,
    activeId,
    isLoading,
    startNewChat,
    selectConversation,
    deleteConversation,
    clearAllConversations,
    sendMessage,
    retryMessage,
  };
}
