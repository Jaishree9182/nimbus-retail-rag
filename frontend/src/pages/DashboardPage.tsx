import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bot,
  Clock,
  Cpu,
  Database,
  FileStack,
  FileText,
  FolderSync,
  Layers,
  RefreshCw,
  Server,
} from 'lucide-react';
import { Badge, Button, Card, Spinner } from '../components/ui';
import {
  checkBackendHealth,
  type HealthCheckResult,
} from '../services/ragService';

const STAT_CARDS = [
  {
    label: 'Total Documents',
    icon: FileStack,
    description: 'Requires a backend statistics endpoint.',
  },
  {
    label: 'Indexed Chunks',
    icon: Layers,
    description: 'Not currently exposed by the API.',
  },
  {
    label: 'FAISS Vectors',
    icon: Database,
    description: 'Not currently exposed by the API.',
  },
  {
    label: 'Last Sync',
    icon: Clock,
    description: 'No sync history endpoint available.',
  },
];

const QUICK_ACTIONS = [
  {
    title: 'Ask AI Assistant',
    description: 'Query your retail knowledge base with grounded answers.',
    to: '/',
    icon: Bot,
  },
  {
    title: 'View Knowledge Base',
    description: 'Inspect indexed documents and file metadata.',
    to: '/knowledge-base',
    icon: FileText,
  },
  {
    title: 'Synchronize Google Drive',
    description: 'Pull new or updated PDF, TXT, and Google Docs files.',
    to: '/drive-sync',
    icon: FolderSync,
  },
];

export function DashboardPage() {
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-navy-900">
            Overview
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Monitor your knowledge base and AI retrieval system.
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
          Check health
        </Button>
      </div>

      {/* Statistics Cards */}
      <section aria-label="System statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map(({ label, icon: Icon, description }) => (
            <Card key={label} padding="md" className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-text-secondary">
                  {label}
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas border border-border text-navy-800">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div>
                <p className="text-lg font-semibold tracking-tight text-navy-900">
                  Not available
                </p>
                <p className="mt-1 text-xs text-text-muted leading-relaxed">
                  {description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* System Health + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Health */}
        <Card className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                System Health
              </h3>
              <p className="text-xs text-text-secondary mt-0.5">
                Live connectivity status for Nimbus services.
              </p>
            </div>
            {checking && <Spinner size="sm" />}
          </div>

          <div className="divide-y divide-border rounded-xl border border-border bg-canvas/40">
            {/* FastAPI Backend */}
            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-border text-navy-900">
                  <Server className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-navy-900">
                    FastAPI Backend
                  </p>
                  <p className="text-xs text-text-secondary truncate">
                    {checking
                      ? 'Checking GET /api/…'
                      : health?.message ?? 'Status unavailable.'}
                  </p>
                </div>
              </div>
              {checking ? (
                <Badge variant="neutral" dot>
                  Checking
                </Badge>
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

            {/* Ollama */}
            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-border text-navy-900">
                  <Cpu className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-navy-900">Ollama</p>
                  <p className="text-xs text-text-secondary">
                    No Ollama health endpoint is exposed by the backend.
                  </p>
                </div>
              </div>
              <Badge variant="neutral" dot>
                Unknown
              </Badge>
            </div>

            {/* Knowledge Base */}
            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-border text-navy-900">
                  <Database className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-navy-900">
                    Knowledge Base
                  </p>
                  <p className="text-xs text-text-secondary">
                    Index status cannot be verified until a stats endpoint is added.
                  </p>
                </div>
              </div>
              <Badge variant="neutral" dot>
                Unavailable
              </Badge>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-navy-900">
              Quick Actions
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Jump straight to core workspace tools.
            </p>
          </div>

          <div className="space-y-2.5">
            {QUICK_ACTIONS.map(({ title, description, to, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="group flex items-start gap-3 rounded-xl border border-border bg-canvas/50 p-3.5 transition-all duration-150 hover:border-navy-800/40 hover:bg-white hover:shadow-[var(--shadow-subtle)] focus-ring"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-border text-navy-800 transition-colors group-hover:bg-navy-900 group-hover:text-white group-hover:border-navy-900">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-navy-900 truncate">
                      {title}
                    </p>
                    <ArrowRight className="h-3.5 w-3.5 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-navy-900 shrink-0" />
                  </div>
                  <p className="mt-0.5 text-xs text-text-secondary leading-relaxed">
                    {description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-navy-900">
            Recent Activity
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Synchronization and retrieval events.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-canvas/50 px-6 py-10 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-border text-text-secondary mb-3">
            <Activity className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-navy-900">
            Recent activity is unavailable
          </p>
          <p className="mt-1 text-xs text-text-secondary max-w-md leading-relaxed">
            The current FastAPI backend does not expose an activity history
            endpoint. Once available, sync runs and indexing events will appear here.
          </p>
        </div>
      </Card>
    </div>
  );
}
