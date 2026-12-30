import React, { useState } from 'react';
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  RotateCcw,
} from 'lucide-react';
import { Button } from '../ui';
import { SourceChips } from './SourceChips';
import type { ChatMessage } from '../../types/api';

interface MessageBubbleProps {
  message: ChatMessage;
  onRetry?: (errorMessageId: string, originalQuestion: string) => void;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  onRetry,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (message.role === 'user') {
    return (
      <div className="flex justify-end animate-[fadeIn_180ms_ease-out]">
        <div className="max-w-[82%] sm:max-w-[70%] space-y-1.5">
          <div className="rounded-2xl rounded-tr-sm bg-navy-900 px-4 py-3 text-sm leading-relaxed text-white shadow-[var(--shadow-subtle)] whitespace-pre-wrap">
            {message.content}
          </div>
          <p className="text-right text-[11px] text-text-muted pr-1">
            {formatTime(message.timestamp)}
          </p>
        </div>
      </div>
    );
  }

  const isError = message.status === 'error';

  return (
    <div className="flex items-start gap-3 animate-[fadeIn_200ms_ease-out]">
      <div
        className={[
          'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
          isError
            ? 'bg-red-50 border-red-200 text-red-600'
            : 'bg-white border-border text-navy-900 shadow-[var(--shadow-subtle)]',
        ].join(' ')}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4" />
        ) : (
          <Bot className="h-4 w-4" />
        )}
      </div>

      <div className="min-w-0 flex-1 max-w-[85%] space-y-1.5">
        <div
          className={[
            'rounded-2xl rounded-tl-sm border px-5 py-4 shadow-[var(--shadow-card)]',
            isError
              ? 'border-red-200 bg-red-50/60 text-red-900'
              : 'border-border bg-white text-text-primary',
          ].join(' ')}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>

          {!isError && message.sources && message.sources.length > 0 && (
            <SourceChips sources={message.sources} />
          )}

          {isError && message.errorMessage && onRetry && (
            <div className="mt-3 pt-3 border-t border-red-200/80">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={() => onRetry(message.id, message.errorMessage!)}
              >
                Retry question
              </Button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] text-text-muted">
            {isError ? 'Request failed' : 'Nimbus Assistant'} ·{' '}
            {formatTime(message.timestamp)}
          </span>

          {!isError && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-text-secondary hover:bg-slate-100 hover:text-navy-900 transition-colors cursor-pointer"
              aria-label="Copy answer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
