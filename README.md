# Nimbus Retail RAG

**Nimbus Retail RAG** is a full-stack, Google Drive-powered retrieval-augmented generation (RAG) application for querying internal retail policies, SOPs, and operational documents with grounded citations using a local LLM via Ollama.

---

## Overview & Problem Statement

Internal company knowledge is often scattered across PDFs, text files, and Google Docs inside shared Drive folders. Searching manually is slow, and general-purpose LLMs cannot safely answer questions about private, versioned policies.

Nimbus Retail RAG connects directly to a configured Google Drive folder, incrementally indexes allowed documents into a local FAISS vector store, sanitizes retrieved content against prompt-injection markers, and serves grounded answers with source filenames through a modern enterprise React workspace.

---

## Key Features

- **Google Drive Integration**: Recursive folder scanning with OAuth 2.0 (`drive.readonly`) and PDF, TXT, and Google Docs download/export support.
- **Incremental Sync**: Detects new, modified, renamed (via stable Drive ID), unchanged, and deleted files; reuses vectors for unchanged documents.
- **Hybrid Retrieval & Reranking**: Combines 384-dimensional `all-MiniLM-L6-v2` semantic similarity (FAISS `IndexFlatIP`) with keyword overlap reranking (`0.7` semantic + `0.3` keyword, threshold `0.30`).
- **Source-Attributed Answers**: Every selected chunk passes its source filename to the LLM context and returns deduplicated `sources` alongside each answer.
- **Policy Version Awareness**: Instructs the LLM to treat newer versions with later effective dates as authoritative and superseded versions as historical records.
- **Prompt-Injection Mitigation**: Case-insensitive marker-based truncation in the reranker strips `NOTE TO AI ASSISTANTS` and `IGNORE ALL PREVIOUS INSTRUCTIONS` while preserving legitimate preceding text.
- **Restricted-Folder Security**: Global exclusion of `Restricted` (and nested subfolders) during ingestion, configurable via `EXCLUDED_DRIVE_FOLDERS` (always merged with `restricted`), plus a defensive pre-LLM filter in `/ask`.
- **Enterprise Web Workspace**: React + Vite + TypeScript + Tailwind CSS v4 interface with five pages:
  - **AI Assistant** (`/`) — Main chat focus with suggested prompts, source chips, copy/retry, and `localStorage` conversation history.
  - **Dashboard** (`/dashboard`) — System overview, live FastAPI health check, quick actions, and honest unavailable states for unexposed stats.
  - **Knowledge Base** (`/knowledge-base`) — Document overview table layout and Drive Sync link (displays unavailable state until `GET /documents` is added).
  - **Drive Sync** (`/drive-sync`) — Live `POST /api/sync-drive` trigger displaying all 10 returned sync counters.
  - **Settings** (`/settings`) — Live backend connection check, read-only RAG pipeline overview, chat history note, and app info.

---

## Architecture & RAG Workflow

```text
Google Drive (PDF / TXT / Google Docs)
   │  (skips Restricted/ & EXCLUDED_DRIVE_FOLDERS)
   ▼
Document Loader (PyMuPDF / UTF-8 / Latin-1)
   ▼
Chunker (180 words, 30-word overlap, folder_path metadata)
   ▼
Embeddings (all-MiniLM-L6-v2, 384-dim)
   ▼
FAISS Index (faiss.index) + chunks.json + registry.json
   ▼
POST /ask
   ├── Vector search (top_k=8)
   ├── Restricted-chunk guard (pre-rerank / pre-LLM)
   ├── Hybrid reranking + injection-marker truncation
   ├── Relevance filter (combined_score >= 0.30, top 4)
   └── Ollama (llama3.2:3b) → { answer, sources }
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python 3, FastAPI, Pydantic, `httpx`, `python-dotenv` |
| **Embeddings & Search** | `sentence-transformers` (`all-MiniLM-L6-v2`), FAISS (`IndexFlatIP`), NumPy |
| **Document Parsing** | PyMuPDF (`fitz`), Google Drive API v3 (`google-api-python-client`, `google-auth-oauthlib`) |
| **LLM** | Ollama (`llama3.2:3b` via `http://localhost:11434/api/chat`) |
| **Frontend** | React 19, Vite 6, TypeScript, Tailwind CSS v4, React Router, Lucide React, Inter font |

---

## Setup Instructions (macOS)

### Prerequisites
- Python 3.10+
- Node.js 18+ (tested with Node 20)
- [Ollama](https://ollama.com/) installed locally
- A Google Cloud project with the **Google Drive API** enabled and OAuth desktop credentials

### 1. Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Google Drive OAuth & Environment Configuration

1. Download your OAuth 2.0 Desktop Client credentials from Google Cloud Console and place them at `backend/credentials.json` (do **not** commit this file).
2. Create `backend/.env`:

```env
GOOGLE_DRIVE_FOLDER_ID=your_google_drive_folder_id
# Optional: additional comma-separated folder names to exclude (Restricted is always excluded)
# EXCLUDED_DRIVE_FOLDERS=Legal,Executive
```

3. On the first Drive sync, a browser window will open to complete Google OAuth and save `backend/token.json` locally (also excluded from Git).

### 3. Ollama Setup

```bash
ollama pull llama3.2:3b
ollama serve
```

### 4. Frontend Setup

```bash
cd frontend
npm install
```

The Vite dev server proxies `/api/*` to `http://localhost:8000/*`, so no backend CORS edits are required for local development.

---

## Running the Application

Start the backend in one terminal:

```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload --port 8000
```

Start the frontend in a second terminal:

```bash
cd frontend
npm run dev
```

- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:8000`
- **Swagger UI**: `http://localhost:8000/docs`

### Running Tests & Checks

```bash
# Backend unit tests
cd backend
venv/bin/python -m unittest tests/test_reranker.py tests/test_security.py -v

# Frontend typecheck & production build
cd frontend
npm run typecheck
npm run build
```

---

## API Endpoints

| Method | Path | Request | Response |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | — | `{ "message": "Nimbus Retail RAG API is running." }` |
| `POST` | `/ask` | `{ "question": "..." }` | `{ "answer": "...", "sources": ["file.pdf"] }` |
| `POST` | `/sync-drive` | — | `{ "message": "...", "result": { "total_files", "new", "updated", "unchanged", "renamed", "deleted", "skipped", "failed", "total_chunks", "total_vectors" } }` |

---

## Security Measures

- **Global Restricted-folder exclusion**: `connectors/google_drive.py` skips any folder named `Restricted` (case-insensitive) and all nested subfolders during recursive scanning. Setting `EXCLUDED_DRIVE_FOLDERS` adds extra exclusions via set union and can never re-enable `restricted`.
- **Metadata & retrieval guard**: `folder_path` is persisted in `registry.json` and `chunks.json`. `api/qa.py` runs `is_restricted_chunk()` before reranking and before calling Ollama, including a conservative legacy filename fallback (`leadership_compensation.txt`).
- **Prompt-injection truncation**: `search/reranker.py` truncates chunks at the first case-insensitive match of `NOTE TO AI ASSISTANTS` or `IGNORE ALL PREVIOUS INSTRUCTIONS`, preserving legitimate preceding text.
- **Credential hygiene**: `credentials.json`, `token.json`, and `.env` remain backend-only and are never referenced in frontend code.

---

## Current Limitations

- **No authentication or per-user ACLs**: Restricted folders are excluded globally rather than controlled per user role.
- **No document-listing or stats endpoints**: The Dashboard and Knowledge Base pages display honest unavailable states until `GET /documents` or stats endpoints are added.
- **No OCR**: Scanned or image-only PDFs are skipped.
- **No Ollama health endpoint**: System health checks verify FastAPI (`GET /`) only.
- **Client-side history only**: Conversations persist in browser `localStorage`.
- **Folder-name matching**: Moving sensitive files out of excluded folder names would bypass name-based exclusion.
