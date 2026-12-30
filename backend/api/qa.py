
from pathlib import Path

from embedding.embedder import generate_embeddings
from search.vector_store import VectorStore
from search.reranker import rerank_results
from llm.ollama_client import generate_answer
from connectors.google_drive import get_excluded_folders

BASE_DIR = Path(__file__).resolve().parent.parent

LEGACY_RESTRICTED_FILENAMES = {
    "leadership_compensation.txt",
}


def is_restricted_chunk(result):
    """Return True if a chunk belongs to an excluded folder or legacy restricted file."""
    excluded = get_excluded_folders()

    folder_path = (result.get("folder_path") or "").replace("\\", "/")
    if folder_path:
        parts = [part.strip().lower() for part in folder_path.split("/") if part.strip()]
        if any(part in excluded for part in parts):
            return True

    file_name = (result.get("file_name") or "").replace("\\", "/")
    name_parts = [part.strip().lower() for part in file_name.split("/") if part.strip()]
    if any(part in excluded for part in name_parts):
        return True

    if name_parts and name_parts[-1] in LEGACY_RESTRICTED_FILENAMES:
        return True

    return False


def ask_question(query):
    store = VectorStore.load(BASE_DIR / "storage")

    query_embedding = generate_embeddings([query])

    # Retrieve more candidates for reranking
    results = store.search(query_embedding, top_k=8)

    # Defensive guard: exclude restricted chunks before reranking or LLM generation
    results = [result for result in results if not is_restricted_chunk(result)]

    if not results:
        return {
            "answer": "I could not find relevant information in the available documents.",
            "sources": []
        }

    # Apply hybrid reranking
    ranked_results = rerank_results(query, results)

    # Keep sufficiently relevant chunks
    filtered_results = [
        result for result in ranked_results
        if result["combined_score"] >= 0.30
    ]

    if not filtered_results:
        return {
            "answer": "I could not find relevant information in the available documents.",
            "sources": []
        }

    # Limit context to the best 4 chunks
    selected_results = filtered_results[:4]

    context = "\n\n".join(
        f"Source document: {result['file_name']}\n"
        f"Content: {result['text']}"
        for result in selected_results
    )

    answer = generate_answer(query, context)

    sources = list(dict.fromkeys(
        result["file_name"] for result in selected_results
    ))

    return {
        "answer": answer,
        "sources": sources
    }
