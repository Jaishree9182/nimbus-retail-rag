
import re
from pathlib import Path

from embedding.embedder import generate_embeddings
from search.vector_store import VectorStore
from search.reranker import rerank_results
from llm.ollama_client import generate_answer

BASE_DIR = Path(__file__).resolve().parent.parent


def ask_question(query):
    store = VectorStore.load(BASE_DIR / "storage")

    query_embedding = generate_embeddings([query])

    # Retrieve more candidates for reranking
    results = store.search(query_embedding, top_k=8)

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
        result["text"] for result in selected_results
    )

    answer = generate_answer(query, context)

    sources = list(dict.fromkeys(
        result["file_name"] for result in selected_results
    ))

    return {
        "answer": answer,
        "sources": sources
    }
