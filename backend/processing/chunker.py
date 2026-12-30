
def chunk_text(text, doc_id, file_name, chunk_size=180, overlap=30, folder_path=""):
    """Split document text into overlapping word-based chunks."""

    words = text.split()
    chunks = []

    if not words:
        return chunks

    if overlap >= chunk_size:
        raise ValueError("Overlap must be smaller than chunk size.")

    start = 0
    chunk_number = 0

    while start < len(words):
        end = min(start + chunk_size, len(words))

        chunk_content = " ".join(words[start:end])

        chunks.append({
            "chunk_id": f"{doc_id}_{chunk_number}",
            "doc_id": doc_id,
            "file_name": file_name,
            "folder_path": folder_path,
            "source": "gdrive",
            "chunk_index": chunk_number,
            "text": chunk_content
        })

        chunk_number += 1
        start += chunk_size - overlap

    return chunks
