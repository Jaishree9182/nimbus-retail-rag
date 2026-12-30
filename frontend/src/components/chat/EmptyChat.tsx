import React from 'react';
import {
  Building2,
  GraduationCap,
  Laptop,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface EmptyChatProps {
  onSelectPrompt: (prompt: string) => void;
}

const SUGGESTED_PROMPTS = [
  {
    text: 'What is our current refund policy?',
    icon: RotateCcw,
    category: 'Policy',
  },
  {
    text: 'What is the annual employee learning budget?',
    icon: GraduationCap,
    category: 'Benefits',
  },
  {
    text: 'What should I do if I lose my laptop?',
    icon: Laptop,
    category: 'IT Security',
  },
  {
    text: 'What is the hotel limit for grade G7 in a Tier 2 city?',
    icon: Building2,
    category: 'Travel',
  },
];

export const EmptyChat: React.FC<EmptyChatProps> = ({ onSelectPrompt }) => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-2xl text-center space-y-8">
        <div className="space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-white shadow-[var(--shadow-card)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-navy-900">
            Your knowledge, one question away.
          </h2>
          <p className="mx-auto max-w-lg text-sm text-text-secondary leading-relaxed">
            Ask questions about your retail documents and get answers grounded in
            your connected knowledge base.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          {SUGGESTED_PROMPTS.map(({ text, icon: Icon, category }) => (
            <button
              key={text}
              type="button"
              onClick={() => onSelectPrompt(text)}
              className="group flex flex-col gap-2 rounded-xl border border-border bg-white p-4 shadow-[var(--shadow-subtle)] transition-all duration-150 hover:border-navy-800/40 hover:shadow-[var(--shadow-card-hover)] cursor-pointer focus-ring"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-canvas border border-border text-navy-800 transition-colors group-hover:bg-navy-900 group-hover:text-white group-hover:border-navy-900">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                  {category}
                </span>
              </div>
              <p className="text-sm font-medium text-navy-900 leading-snug">
                {text}
              </p>
            </button>
          ))}
        </div>

        <p className="text-xs text-text-muted max-w-md mx-auto">
          Answers are generated using your indexed documents. Verify important
          decisions against the original source.
        </p>
      </div>
    </div>
  );
};
