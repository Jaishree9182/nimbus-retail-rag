import { useCallback, useEffect, useState } from 'react';
import {
  Cpu,
  Database,
  FileText,
  HardDrive,
  Info,
  MessageSquare,
  RefreshCw,
  Search,
  Server,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Card, Spinner } from '../components/ui';
import {
  checkBackendHealth,
  type HealthCheckResult,
} from '../services/ragService';

const PIPELINE_ITEMS = [
  { label: 'Document source', value: 'Google Drive', icon: HardDrive },
  { label: 'Document processing', value: 'PDF, TXT, Google Docs', icon: FileText },
  { label: 'Embedding model', value: 'all-MiniLM-L6-v2', icon: Sparkles },
  { label: 'Vector database', value: 'FAISS', icon: Database },
  { label: 'Retrieval', value: 'Hybrid retrieval with reranking', icon: Search },
  { label: 'LLM', value: 'Ollama (llama3.2:3b)', icon: Cpu },
];

export function SettingsPage() {
  const [checking, setChecking] = useState(true);
  const [health, setHealth] = useState<HealthCheckResult | null>(null);

  const runHealthCheck = useCallback(async () => {
    setChecking(true);
    const result = await checkBackendHealth();
    setHealth(result);
    setChecking(false);
  }, []);

  useEffect(() => {
    void runHealthCheck();
  }, [runHealthCheck]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-navy-900">
          Settings
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Application configuration and system information.
        </p>
      </div>

      {/* Backend Connection */}
      <Card className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-navy-900">
              Backend Connection
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Live connectivity check via the Vite development proxy.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            loading={checking}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            onClick={runHealthCheck}
            className="self-start sm:self-auto"
          >
            Check connection
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-border bg-canvas/50 p-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-text-secondary">
              API Base URL
            </p>
            <p className="text-sm font-mono font-medium text-navy-900">/api</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-text-secondary">
              Backend Status
            </p>
            <div className="flex items-center gap-2.5">
              {checking ? (
                <>
                  <Badge variant="neutral" dot>
                    Checking
                  </Badge>
                  <Spinner size="sm" />
                </>
              ) : health?.online ? (
                <Badge variant="success" dot>
                  Online
                </Badge>
              ) : (
                <Badge variant="error" dot>
                  Offline
                </Badge>
              )}
            </div>
            {!checking && health?.message && (
              <p className="text-xs text-text-secondary pt-0.5">
                {health.message}
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* RAG Pipeline Information */}
      <Card className="space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-navy-900">
              RAG Pipeline Information
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Project configuration information — not live health monitoring.
            </p>
          </div>
          <Badge variant="neutral">Read-only</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {PIPELINE_ITEMS.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex items-start gap-3 rounded-xl border border-border bg-canvas/50 p-3.5"
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-border text-navy-800">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-text-secondary">{label}</p>
                <p className="mt-0.5 text-sm font-medium text-navy-900 break-words">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Chat History + About */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas border border-border text-navy-800">
              <MessageSquare className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-navy-900">
              Chat History
            </h3>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">
            Conversation history is stored locally in your browser via{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-navy-900">
              localStorage
            </code>
            . To manage, delete, or clear saved conversations, open the{' '}
            <span className="font-medium text-navy-900">AI Assistant</span>{' '}
            page and use the conversation history panel.
          </p>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas border border-border text-navy-800">
              <Info className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-navy-900">About</h3>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-navy-900">
              Nimbus Retail RAG
            </p>
            <p className="text-xs text-text-secondary leading-relaxed">
              Google Drive-powered retrieval-augmented generation application.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border text-xs">
            <div className="flex items-center gap-2 text-text-secondary">
              <Server className="h-3.5 w-3.5 text-navy-800 shrink-0" />
              <span>
                <strong className="font-medium text-navy-900">Frontend:</strong>{' '}
                React, TypeScript, Vite
              </span>
            </div>
            <div className="flex items-center gap-2 text-text-secondary">
              <Cpu className="h-3.5 w-3.5 text-navy-800 shrink-0" />
              <span>
                <strong className="font-medium text-navy-900">Backend:</strong>{' '}
                FastAPI, Python
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
