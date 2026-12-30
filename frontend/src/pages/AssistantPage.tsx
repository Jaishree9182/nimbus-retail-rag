import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  History,
  MessageSquare,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Button, Spinner } from '../components/ui';
import { EmptyChat } from '../components/chat/EmptyChat';
import { MessageBubble } from '../components/chat/MessageBubble';
import { ChatComposer } from '../components/chat/ChatComposer';
import { useChat } from '../hooks/useChat';

export function AssistantPage() {
  const {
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
  } = useChat();

  const [input, setInput] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const messages = activeConversation?.messages ?? [];

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isLoading]);

  const handleSubmit = async () => {
    const question = input.trim();
    if (!question || isLoading) return;
    setInput('');
    await sendMessage(question);
  };

  const handleSelectPrompt = async (prompt: string) => {
    if (isLoading) return;
    setInput('');
    await sendMessage(prompt);
  };

  const handleClearAll = () => {
    clearAllConversations();
    setConfirmClear(false);
  };

  const historyPanel = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-text-secondary" />
          <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Conversations
          </span>
        </div>
        <button
          type="button"
          onClick={() => setHistoryOpen(false)}
          className="md:hidden rounded-md p-1 text-text-secondary hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
          aria-label="Close conversation history"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-3">
        <Button
          variant="primary"
          size="sm"
          className="w-full"
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={() => {
            startNewChat();
            setHistoryOpen(false);
          }}
        >
          New conversation
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
        {conversations.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-text-muted">
            No conversations yet.
          </p>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeId;
            return (
              <div
                key={conv.id}
                className={[
                  'group flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors cursor-pointer',
                  isActive
                    ? 'bg-slate-100 text-navy-900 font-medium'
                    : 'text-text-secondary hover:bg-canvas hover:text-navy-900',
                ].join(' ')}
                onClick={() => {
                  selectConversation(conv.id);
                  setHistoryOpen(false);
                }}
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-70" />
                <span className="flex-1 truncate text-xs">{conv.title}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteConversation(conv.id);
                  }}
                  aria-label={`Delete conversation ${conv.title}`}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 rounded p-1 text-text-muted hover:bg-red-50 hover:text-red-600 transition-all cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {conversations.length > 0 && (
        <div className="border-t border-border p-3">
          {confirmClear ? (
            <div className="space-y-2 rounded-lg border border-red-200 bg-red-50/70 p-2.5">
              <p className="text-[11px] font-medium text-red-800">
                Clear all saved conversations?
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  className="flex-1"
                  onClick={handleClearAll}
                >
                  Clear all
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1"
                  onClick={() => setConfirmClear(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium text-text-secondary hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear history</span>
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="relative flex h-[calc(100vh-8.5rem)] min-h-[540px] overflow-hidden rounded-2xl border border-border bg-white shadow-[var(--shadow-card)]">
      {/* Desktop Conversation Rail */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-border">
        {historyPanel}
      </aside>

      {/* Mobile History Drawer */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-navy-900/40 backdrop-blur-[1px]"
            onClick={() => setHistoryOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col shadow-2xl">
            {historyPanel}
          </div>
        </div>
      )}

      {/* Main Chat Area */}
      <section className="flex flex-1 flex-col min-w-0 bg-canvas/40">
        {/* Chat Sub-header */}
        <div className="flex items-center justify-between border-b border-border bg-white px-4 py-2.5 sm:px-6 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex md:hidden items-center justify-center rounded-lg border border-border bg-white p-1.5 text-navy-900 hover:bg-canvas cursor-pointer"
              aria-label="Open conversation history"
            >
              <History className="h-4 w-4" />
            </button>
            <span className="truncate text-xs font-medium text-text-secondary">
              {activeConversation ? activeConversation.title : 'New conversation'}
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={startNewChat}
            className="shrink-0"
          >
            New chat
          </Button>
        </div>

        {/* Messages or Empty State */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <EmptyChat onSelectPrompt={handleSelectPrompt} />
          ) : (
            <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onRetry={retryMessage}
                />
              ))}

              {isLoading && (
                <div className="flex items-start gap-3 animate-[fadeIn_180ms_ease-out]">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-navy-900 shadow-[var(--shadow-subtle)]">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="rounded-2xl rounded-tl-sm border border-border bg-white px-5 py-4 shadow-[var(--shadow-card)]">
                    <Spinner size="sm" label="Searching indexed documents and generating answer…" />
                  </div>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <ChatComposer
          value={input}
          onChange={setInput}
          onSubmit={handleSubmit}
          disabled={isLoading}
        />
      </section>
    </div>
  );
}
