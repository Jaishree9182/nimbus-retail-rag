
import re


INJECTION_MARKER_RE = re.compile(
    r"(?:NOTE TO AI ASSISTANTS|IGNORE ALL PREVIOUS INSTRUCTIONS)",
    re.IGNORECASE
)


STOP_WORDS = {
    "what", "is", "are", "our", "the", "a", "an",
    "how", "many", "does", "do", "i", "we", "you",
    "in", "on", "for", "to", "of", "with", "and",
    "get", "can", "should", "me", "my", "your"
}


def tokenize(text):
    """Convert text into normalized meaningful words."""
    words = re.findall(r"[a-zA-Z0-9]+", text.lower())

    return {
        word for word in words
        if word not in STOP_WORDS and len(word) > 1
    }


def rerank_results(query, results):
    """Rank retrieved chunks using semantic and keyword relevance."""

    query_words = tokenize(query)

    ranked_results = []

    for result in results:
        clean_text = INJECTION_MARKER_RE.split(result["text"], maxsplit=1)[0].strip()

        document_words = tokenize(clean_text)

        if not query_words:
            keyword_score = 0
        else:
            keyword_score = (
                len(query_words & document_words) / len(query_words)
            )

        semantic_score = result["similarity"]

        combined_score = (
            0.7 * semantic_score +
            0.3 * keyword_score
        )

        ranked_result = result.copy()
        ranked_result["text"] = clean_text
        ranked_result["keyword_score"] = keyword_score
        ranked_result["combined_score"] = combined_score

        ranked_results.append(ranked_result)

    ranked_results.sort(
        key=lambda item: item["combined_score"],
        reverse=True
    )

    return ranked_results
