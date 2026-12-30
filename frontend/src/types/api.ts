export interface AskRequest {
  question: string;
}

export interface AskResponse {
  answer: string;
  sources: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
  timestamp: string;
  status?: 'sent' | 'error';
  errorMessage?: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface ApiError {
  message: string;
  status?: number;
}

export interface DriveSyncCounters {
  total_files: number;
  new: number;
  updated: number;
  unchanged: number;
  renamed: number;
  deleted: number;
  skipped: number;
  failed: number;
  total_chunks: number;
  total_vectors: number;
}

export interface DriveSyncResponse {
  message: string;
  result: DriveSyncCounters;
}
