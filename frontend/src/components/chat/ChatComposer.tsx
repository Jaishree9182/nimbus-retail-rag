import React, { useEffect, useRef } from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  value,
  onChange,
  onSubmit,
  disabled = false,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (value.trim() && !disabled) {
        onSubmit();
      }
    }
  };

  const canSend = value.trim().length > 0 && !disabled;

  return (
    <div className="border-t border-border bg-white/90 backdrop-blur-sm px-4 py-3 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-end gap-2 rounded-2xl border border-border bg-canvas/70 px-3.5 py-2.5 shadow-[var(--shadow-subtle)] transition-all focus-within:border-navy-800 focus-within:bg-white focus-within:ring-2 focus-within:ring-navy-900/10">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Ask a question about your Nimbus Retail documents…"
            className="flex-1 resize-none bg-transparent py-1 text-sm text-navy-900 placeholder:text-text-muted focus:outline-none disabled:opacity-60 max-h-40 leading-relaxed"
            aria-label="Ask a question"
          />

          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSend}
            aria-label="Send question"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white shadow-[var(--shadow-subtle)] transition-all hover:bg-navy-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer focus-ring"
          >
            {disabled ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowUp className="h-4 w-4" />
            )}
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] text-text-muted">
          Press <kbd className="font-sans font-medium text-text-secondary">Enter</kbd> to send,{' '}
          <kbd className="font-sans font-medium text-text-secondary">Shift + Enter</kbd> for a new line.
        </p>
      </div>
    </div>
  );
};
