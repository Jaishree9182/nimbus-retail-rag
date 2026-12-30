
# Nimbus Retail RAG

A Retrieval-Augmented Generation (RAG) system that connects to Google Drive, indexes business documents, and answers natural-language questions using relevant document context.

## Features

- Google Drive OAuth authentication.
- Recursive Google Drive folder scanning.
- PDF, TXT, and Google Docs text extraction.
- Text normalization and overlapping chunking.
- SentenceTransformer embeddings using `all-MiniLM-L6-v2`.
- FAISS vector similarity search.
- Hybrid retrieval using semantic similarity and keyword relevance.
- Local LLM answer generation using Ollama and `llama3.2:3b`.
- Source attribution for generated answers.
- Incremental synchronization that detects new, modified, renamed, and deleted files.
- Basic protection against prompt injection in retrieved documents.

## Architecture

Google Drive
    |
    v
Drive Connector
    |
    v
Document Loader
    |
    v
Text Chunker
    |
    v
Embedding Model
    |
    v
FAISS Vector Store
    |
    v
Hybrid Retrieval and Reranking
    |
    v
Ollama LLM
    |
    v
Answer with Sources

## Technology Stack

| Component | Technology |
|---|---|
| Backend API | FastAPI |
| Language | Python |
| Document Source | Google Drive API |
| PDF Extraction | PyMuPDF |
| Embeddings | SentenceTransformers |
| Embedding Model | all-MiniLM-L6-v2 |
| Vector Database | FAISS |
| LLM Runtime | Ollama |
| Generation Model | llama3.2:3b |
| Retrieval | Semantic + keyword reranking |

## Project Structure

```text
nimbus-rag/
├── backend/
│   ├── api/
│   ├── connectors/
│   ├── processing/
│   ├── embedding/
│   ├── search/
│   ├── storage/
│   ├── llm/
│   ├── main.py
│   ├── credentials.json
│   └── .env
├── docs/
│   └── progress.md
├── .gitignore
└── README.md
```

Sensitive credentials and generated token files must not be committed.

## Setup

### 1. Create and activate virtual environment

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Google Drive

- Enable Google Drive API in Google Cloud.
- Configure OAuth credentials.
- Place the OAuth client file in the backend directory.
- Configure the target folder ID in `.env`.

### 4. Start Ollama

Ensure Ollama is installed and running.

```bash
ollama pull llama3.2:3b
```

### 5. Start the API

```bash
python -m uvicorn main:app --reload
```

Swagger documentation:

http://127.0.0.1:8000/docs

## API Endpoints

### POST /sync-drive

Synchronizes Google Drive documents and updates the local vector index.

### POST /ask

Accepts a natural-language question and returns a grounded answer with source filenames.

Example:

```json
{
  "question": "What is our refund policy?"
}
```

## Sample Questions

- What is our refund policy?
- What is the annual learning budget?
- What are our company policies on compliance?
- What should I do if I lose my laptop?
- What does SOP-SEC-014 cover?

## Current Validation

- Refund policy retrieval: passed.
- Annual learning budget retrieval: passed.
- Compliance retrieval: passed.
- Missing-information handling: passed.
- SOP document retrieval: passed.
- Laptop-loss procedure retrieval: passed.
- Incremental Drive sync: passed.

Latest sync validation: 15 files, 35 chunks and 35 vectors; 0 failed files.

## Limitations

- Scanned PDFs require OCR, which is not currently implemented.
- Image-only documents are not processed.
- Restricted-folder access control needs a production-ready permission layer.
- Duplicate document content may produce duplicate sources.
- Hybrid retrieval and source attribution can be improved further.
- Deployment and production monitoring are not yet configured.
