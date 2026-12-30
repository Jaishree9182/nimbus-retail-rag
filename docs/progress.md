
# Nimbus Retail RAG — Development Progress

## Completed Components

### 1. Google Drive Integration
- Configured Google OAuth authentication.
- Implemented recursive folder scanning.
- Implemented file metadata retrieval.
- Added PDF, TXT and Google Docs download/export support.

### 2. Document Processing
- Implemented PDF text extraction using PyMuPDF.
- Added UTF-8 and Latin-1 text decoding.
- Added empty, unsupported and extraction-error handling.
- Implemented overlapping word-based chunking.
- Added document metadata to every chunk.

### 3. Embedding and Vector Storage
- Integrated SentenceTransformers.
- Configured `all-MiniLM-L6-v2`.
- Implemented 384-dimensional embeddings.
- Integrated FAISS similarity search.
- Added vector index and chunk persistence.

### 4. Incremental Synchronization
- Detects new files.
- Detects modified files.
- Detects renamed files using stable Drive IDs.
- Detects deleted files.
- Reuses vectors for unchanged files.
- Preserves existing indexed content when processing fails.

### 5. Question Answering
- Implemented FastAPI `/ask`.
- Integrated Ollama with `llama3.2:3b`.
- Added semantic retrieval.
- Implemented keyword-based reranking.
- Added similarity and combined relevance scoring.
- Returns source filenames with answers.
- Added instructions to ignore malicious document instructions.
- Returns a fallback response when relevant information is unavailable.

### 6. API and Documentation
- Implemented `/sync-drive`.
- Implemented `/ask`.
- Added Swagger API documentation.
- Created project README.

## Validation Results

| Test | Result |
|---|---|
| Refund policy retrieval | Passed |
| Annual learning budget | Passed |
| Compliance retrieval | Passed |
| Missing stock option information | Passed |
| SOP-SEC-014 retrieval | Passed |
| Lost laptop procedure | Passed |
| Incremental Drive sync | Passed |

## Latest Synchronization

- Total files: 14
- New: 0
- Updated: 0
- Unchanged: 14
- Renamed: 0
- Deleted: 1
- Failed: 0
- Total chunks: 34
- Total vectors: 34

## Known Limitations

- OCR is not implemented for scanned PDFs.
- Image-only documents are unsupported.
- Restricted-folder permission enforcement needs improvement.
- Duplicate document content can produce duplicate sources.
- Source attribution and retrieval quality can be improved.
- Production deployment and monitoring remain pending.

## Next Improvements

- Improve document-level source attribution.
- Deduplicate identical document content.
- Add OCR support for scanned PDFs.
- Implement access-control-aware retrieval.
- Add automated tests.
- Prepare deployment configuration.

## RAG Debugging and Verification

### 1. Fixed Reranker Injection-Marker Handling
- Replaced line-based removal with case-insensitive marker-based truncation.
- Preserved legitimate text before same-line injection markers.
- Added regression tests (`backend/tests/test_reranker.py`); all 4 passed.

### 2. Simplified Ollama Generation
- Removed the verbose prompt and separate system message in `backend/llm/ollama_client.py`.
- Adopted a minimal context/question prompt.
- Preserved existing API configuration and response handling.

### 3. Added Source Filename Metadata to LLM Context
- Updated `backend/api/qa.py` so each selected chunk includes its source document filename.
- Resolved ambiguity in questions referring to supplier deliveries.

### 4. Final Live Verification
- Question: "When are supplier deliveries?"
- Answer: "Supplier deliveries arrive every Tuesday and Friday."
- Source: `Supplier_Email.txt`.
- Full retrieval-to-generation pipeline passed.

## Security Fix: Restricted-Folder Exclusion

- Added configurable `EXCLUDED_DRIVE_FOLDERS` denylist in `backend/connectors/google_drive.py` (always unioned with `DEFAULT_EXCLUDED_FOLDERS = {"restricted"}`, case-insensitive) and skipped excluded folders and all nested descendants during recursive scanning.
- Preserved relative `folder_path` metadata across `google_drive.py`, `drive_sync.py`, and `processing/chunker.py`.
- Added defensive pre-rerank / pre-LLM `is_restricted_chunk()` filtering in `backend/api/qa.py`, including conservative legacy filename fallback (`leadership_compensation.txt`) so restricted content cannot reach the LLM or appear in `sources`.
- Added 6 regression tests in `backend/tests/test_security.py` covering folder exclusion, nested subfolders, chunk metadata, `get_excluded_folders()` default retention, legacy fallback, and pre-LLM filtering — all 6 passed.
- Manual Drive re-sync completed: 14 files retained, 1 restricted file deleted, 34 chunks / 34 vectors indexed.
- Live security verification completed.

## Frontend Implementation (React + Vite + TypeScript + Tailwind v4)

- **Design System & Shell**: Deep navy (`#0F172A`), crisp white, and soft neutral (`#F8FAFC`) theme with Inter typography, Lucide React icons, collapsible desktop sidebar, mobile slide-out drawer, and `/api` → `http://localhost:8000` Vite proxy.
- **AI Assistant (`/`)**: Primary workspace with welcome empty state, 4 suggested prompts, real `POST /api/ask` integration, source citation chips, copy/retry actions, and `localStorage` conversation history (`useChat`).
- **Dashboard (`/dashboard`)**: Overview KPI cards (honest unavailable states), live FastAPI health check (`GET /api/`), quick-action navigation cards, and empty recent-activity state.
- **Drive Sync (`/drive-sync`)**: Live `POST /api/sync-drive` trigger with duplicate-request protection, error handling that preserves previous results, and all 10 returned counters.
- **Knowledge Base (`/knowledge-base`)**: Summary cards and responsive document table layout displaying honest unavailable states until a `GET /documents` endpoint is added.
- **Settings (`/settings`)**: Live backend connection check, read-only RAG pipeline overview, `localStorage` chat history note, and app info.
- **Integration checks completed**: `npm run typecheck` (0 errors), `npm run build` (passed), and secret/storage scan across `frontend/src/` (0 matches).

## Remaining Tasks

- Final demo recording.
- Capture application screenshots.
- Final documentation review.
- Push to GitHub.

