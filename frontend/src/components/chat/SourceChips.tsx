import React from 'react';
import { File, FileSpreadsheet, FileText } from 'lucide-react';

interface SourceChipsProps {
  sources: string[];
}

function getFileIcon(fileName: string) {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) {
    return <FileText className="h-3.5 w-3.5 text-red-600 shrink-0" />;
  }
  if (lower.endsWith('.txt') || lower.endsWith('.md')) {
    return <FileText className="h-3.5 w-3.5 text-slate-600 shrink-0" />;
  }
  if (lower.endsWith('.doc') || lower.endsWith('.docx')) {
    return <FileText className="h-3.5 w-3.5 text-blue-600 shrink-0" />;
  }
  if (lower.endsWith('.csv') || lower.endsWith('.xlsx')) {
    return <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600 shrink-0" />;
  }
  return <File className="h-3.5 w-3.5 text-slate-500 shrink-0" />;
}

export const SourceChips: React.FC<SourceChipsProps> = ({ sources }) => {
  if (!sources.length) return null;

  return (
    <div className="mt-4 pt-3 border-t border-border">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary mb-2">
        Sources ({sources.length})
      </p>
      <div className="flex flex-wrap gap-2">
        {sources.map((source) => (
          <span
            key={source}
            title={`Source reference: ${source}`}
            aria-label={`Source reference: ${source}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-navy-900 shadow-[var(--shadow-subtle)] transition-colors hover:border-border-strong hover:bg-white cursor-default"
          >
            {getFileIcon(source)}
            <span className="max-w-[240px] truncate">{source}</span>
          </span>
        ))}
      </div>
    </div>
  );
};
