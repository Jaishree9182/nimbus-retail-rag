import { Link } from 'react-router-dom';
import {
  Database,
  FileStack,
  FileText,
  FolderSync,
  Layers,
} from 'lucide-react';
import { Button, Card } from '../components/ui';

const SUMMARY_CARDS = [
  {
    label: 'Total Documents',
    icon: FileStack,
    description: 'Requires a GET /documents endpoint.',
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
];

const TABLE_COLUMNS = [
  'Document Name',
  'File Type',
  'Status',
  'Chunks',
  'Last Updated',
];

export function KnowledgeBasePage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-navy-900">
            Knowledge Base
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Explore the documents powering your AI assistant.
          </p>
        </div>

        <Link to="/drive-sync" className="self-start sm:self-auto">
          <Button
            variant="primary"
            size="md"
            leftIcon={<FolderSync className="h-4 w-4" />}
          >
            Synchronize Google Drive
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <section aria-label="Document overview">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {SUMMARY_CARDS.map(({ label, icon: Icon, description }) => (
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

      {/* Document Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h3 className="text-sm font-semibold text-navy-900">
              Indexed Documents
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Document metadata and indexing status from Google Drive.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-canvas/70">
                {TABLE_COLUMNS.map((col) => (
                  <th
                    key={col}
                    scope="col"
                    className="whitespace-nowrap px-6 py-3 text-xs font-semibold uppercase tracking-wider text-text-secondary"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={TABLE_COLUMNS.length} className="px-6 py-14">
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-canvas border border-border text-text-secondary mb-3.5">
                      <FileText className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-semibold text-navy-900">
                      Document listing is not available
                    </p>
                    <p className="mt-1.5 text-xs text-text-secondary max-w-md leading-relaxed">
                      The current FastAPI backend does not expose a document-listing
                      endpoint (such as <code className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded">GET /documents</code>).
                      You can still synchronize files from Google Drive to update the
                      knowledge base used by the AI Assistant.
                    </p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
