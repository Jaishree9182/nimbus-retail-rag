import type { AskRequest, AskResponse, DriveSyncResponse } from '../types/api';

const API_BASE = '/api';

export class RagApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'RagApiError';
    this.status = status;
  }
}

export async function askQuestion(question: string): Promise<AskResponse> {
  const trimmed = question.trim();
  if (!trimmed) {
    throw new RagApiError('Question cannot be empty.');
  }

  let response: Response;
  try {
    const payload: AskRequest = { question: trimmed };
    response = await fetch(`${API_BASE}/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new RagApiError(
      'Unable to reach the Nimbus backend. Ensure the FastAPI server is running on port 8000.'
    );
  }

  if (!response.ok) {
    let detail = `Request failed with status ${response.status}.`;
    try {
      const errorBody = (await response.json()) as { detail?: string };
      if (errorBody?.detail) {
        detail = errorBody.detail;
      }
    } catch {
      // Keep default status message when body is not JSON
    }
    throw new RagApiError(detail, response.status);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new RagApiError('Received an invalid JSON response from the backend.');
  }

  if (!data || typeof data !== 'object') {
    throw new RagApiError('Received an unexpected response format from the backend.');
  }

  const record = data as Record<string, unknown>;
  const answer =
    typeof record.answer === 'string' && record.answer.trim().length > 0
      ? record.answer.trim()
      : 'No answer was returned by the backend.';

  const sources = Array.isArray(record.sources)
    ? record.sources.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];

  return { answer, sources };
}

export interface HealthCheckResult {
  online: boolean;
  message: string;
}

export async function checkBackendHealth(): Promise<HealthCheckResult> {
  try {
    const response = await fetch(`${API_BASE}/`, {
      method: 'GET',
    });

    if (!response.ok) {
      return {
        online: false,
        message: `Backend responded with status ${response.status}.`,
      };
    }

    const data = (await response.json()) as { message?: unknown };
    return {
      online: true,
      message:
        typeof data.message === 'string' && data.message.trim().length > 0
          ? data.message.trim()
          : 'FastAPI backend is reachable.',
    };
  } catch {
    return {
      online: false,
      message: 'Unable to reach FastAPI backend on port 8000.',
    };
  }
}

export async function syncDrive(): Promise<DriveSyncResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/sync-drive`, {
      method: 'POST',
    });
  } catch {
    throw new RagApiError(
      'Unable to reach the Nimbus backend. Ensure the FastAPI server is running on port 8000.'
    );
  }

  if (!response.ok) {
    let detail = `Sync failed with status ${response.status}.`;
    try {
      const errorBody = (await response.json()) as { detail?: string };
      if (errorBody?.detail) {
        detail = errorBody.detail;
      }
    } catch {
      // Keep default status message when body is not JSON
    }
    throw new RagApiError(detail, response.status);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new RagApiError('Received an invalid JSON response from the sync endpoint.');
  }

  if (!data || typeof data !== 'object') {
    throw new RagApiError('Received an unexpected response format from the sync endpoint.');
  }

  const record = data as Record<string, unknown>;
  const message =
    typeof record.message === 'string' && record.message.trim().length > 0
      ? record.message.trim()
      : 'Google Drive sync completed.';

  const rawResult = record.result;
  if (!rawResult || typeof rawResult !== 'object') {
    throw new RagApiError('Sync response did not include result counters.');
  }

  const r = rawResult as Record<string, unknown>;
  const num = (key: string) => (typeof r[key] === 'number' ? (r[key] as number) : 0);

  return {
    message,
    result: {
      total_files: num('total_files'),
      new: num('new'),
      updated: num('updated'),
      unchanged: num('unchanged'),
      renamed: num('renamed'),
      deleted: num('deleted'),
      skipped: num('skipped'),
      failed: num('failed'),
      total_chunks: num('total_chunks'),
      total_vectors: num('total_vectors'),
    },
  };
}
