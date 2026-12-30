import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Database,
  FileCheck2,
  FileEdit,
  FilePlus2,
  FileStack,
  FileX2,
  FolderSync,
  HardDrive,
  Layers,
  MinusCircle,
  RefreshCw,
  Tag,
} from 'lucide-react';
import { Badge, Button, Card, Spinner } from '../components/ui';
import { RagApiError, syncDrive } from '../services/ragService';
import type { DriveSyncCounters } from '../types/api';

type SyncStatus = 'idle' | 'syncing' | 'completed' | 'failed';

export function DriveSyncPage() {
  const [status, setStatus] = useState<SyncStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<DriveSyncCounters | null>(null);
  const [lastMessage, setLastMessage] = useState<string | null>(null);

  const handleSync = async () => {
    if (status === 'syncing') return;

    setStatus('syncing');
    setErrorMessage(null);

    try {
      const response = await syncDrive();
      setLastResult(response.result);
      setLastMessage(response.message);
      setStatus('completed');
    } catch (err) {
      const message =
        err instanceof RagApiError
          ? err.message
          : 'An unexpected error occurred while synchronizing Google Drive.';
      setErrorMessage(message);
      setStatus('failed');
    }
  };

  const renderStatusBadge = () => {
    if (status === 'syncing') {
      return (
        <Badge variant="info" dot>
          Syncing
        </Badge>
      );
    }
    if (status === 'completed') {
      return (
        <Badge variant="success" dot>
          Completed
        </Badge>
      );
    }
    if (status === 'failed') {
      return (
        <Badge variant="error" dot>
          Failed
        </Badge>
      );
    }
    return null;
  };

  const resultItems = lastResult
    ? [
        {
          label: 'Total Files',
          value: lastResult.total_files,
          icon: FileStack,
          tone: 'default' as const,
        },
        {
          label: 'New',
          value: lastResult.new,
          icon: FilePlus2,
          tone: 'default' as const,
        },
        {
          label: 'Updated',
          value: lastResult.updated,
          icon: FileEdit,
          tone: 'default' as const,
        },
        {
          label: 'Unchanged',
          value: lastResult.unchanged,
          icon: FileCheck2,
          tone: 'default' as const,
        },
        {
          label: 'Renamed',
          value: lastResult.renamed,
          icon: Tag,
          tone: 'default' as const,
        },
        {
          label: 'Deleted',
          value: lastResult.deleted,
          icon: FileX2,
          tone: 'default' as const,
        },
        {
          label: 'Skipped',
          value: lastResult.skipped,
          icon: MinusCircle,
          tone: lastResult.skipped > 0 ? ('warning' as const) : ('default' as const),
        },
        {
          label: 'Failed',
          value: lastResult.failed,
          icon: AlertTriangle,
          tone: lastResult.failed > 0 ? ('error' as const) : ('default' as const),
        },
        {
          label: 'Total Chunks',
          value: lastResult.total_chunks,
          icon: Layers,
          tone: 'default' as const,
        },
        {
          label: 'Total Vectors',
          value: lastResult.total_vectors,
          icon: Database,
          tone: 'default' as const,
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-navy-900">
          Google Drive Sync
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Synchronize your Google Drive documents with the Nimbus knowledge base.
        </p>
      </div>

      {/* Sync Action Card */}
      <Card className="space-y-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white shadow-[var(--shadow-subtle)]">
              <HardDrive className="h-5.5 w-5.5" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-base font-semibold text-navy-900">
                  Synchronize Drive Folder
                </h3>
                {renderStatusBadge()}
              </div>
              <p className="text-sm text-text-secondary leading-relaxed max-w-xl">
                Discovers PDF, TXT, and Google Docs files from the configured
                Google Drive folder, updates embeddings, and rebuilds the FAISS index.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            loading={status === 'syncing'}
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={handleSync}
            disabled={status === 'syncing'}
            className="shrink-0 self-start sm:self-center"
          >
            {status === 'syncing' ? 'Syncing…' : 'Sync Now'}
          </Button>
        </div>

        {/* Live syncing indicator */}
        {status === 'syncing' && (
          <div className="flex items-center gap-3 rounded-xl border border-border bg-canvas px-4 py-3">
            <Spinner
              size="sm"
              label="Waiting for POST /api/sync-drive to complete…"
            />
          </div>
        )}

        {/* Error Banner */}
        {status === 'failed' && errorMessage && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-red-900">
            <AlertCircle className="h-4.5 w-4.5 text-red-600 shrink-0 mt-0.5" />
            <div className="min-w-0 text-sm">
              <p className="font-medium">Synchronization failed</p>
              <p className="mt-0.5 text-xs text-red-800 leading-relaxed">
                {errorMessage}
              </p>
              {lastResult && (
                <p className="mt-1 text-xs text-red-700">
                  Showing the previous successful sync result below.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Success Message */}
        {status === 'completed' && lastMessage && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-emerald-900">
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-sm font-medium">{lastMessage}</p>
          </div>
        )}
      </Card>

      {/* Results or Empty State */}
      {lastResult ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-navy-900">
              Synchronization Results
            </h3>
            {lastResult.failed > 0 && (
              <Badge variant="error" dot>
                {lastResult.failed} failed
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {resultItems.map(({ label, value, icon: Icon, tone }) => {
              const cardBorder =
                tone === 'error'
                  ? 'border-red-200 bg-red-50/40'
                  : tone === 'warning'
                    ? 'border-amber-200 bg-amber-50/40'
                    : '';
              const iconBox =
                tone === 'error'
                  ? 'bg-red-100 border-red-200 text-red-700'
                  : tone === 'warning'
                    ? 'bg-amber-100 border-amber-200 text-amber-700'
                    : 'bg-canvas border-border text-navy-800';
              const valueColor =
                tone === 'error'
                  ? 'text-red-700'
                  : tone === 'warning'
                    ? 'text-amber-700'
                    : 'text-navy-900';

              return (
                <Card key={label} padding="sm" className={`space-y-3 ${cardBorder}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-text-secondary truncate">
                      {label}
                    </span>
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${iconBox}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                  </div>
                  <p className={`text-2xl font-semibold tracking-tight ${valueColor}`}>
                    {value}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>
      ) : (
        <Card className="flex flex-col items-center justify-center text-center py-12 px-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-canvas border border-border text-text-secondary mb-4">
            <FolderSync className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-navy-900">
            No sync performed yet
          </h3>
          <p className="mt-1.5 text-sm text-text-secondary max-w-md leading-relaxed">
            No synchronization has been run from this page yet. Click{' '}
            <span className="font-medium text-navy-900">Sync Now</span> to pull
            documents from Google Drive and view the real indexing results here.
          </p>
        </Card>
      )}
    </div>
  );
}
