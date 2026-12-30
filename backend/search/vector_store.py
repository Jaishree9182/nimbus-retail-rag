
import faiss
import json
import numpy as np

from pathlib import Path


class VectorStore:
    def __init__(self, dimension=384):
        self.dimension = dimension
        self.index = faiss.IndexFlatIP(dimension)
        self.chunks = []

    def add(self, embeddings, chunks):
        if len(embeddings) != len(chunks):
            raise ValueError("Embeddings and chunks count must match.")

        if not chunks:
            return

        vectors = np.asarray(embeddings, dtype="float32")

        if vectors.ndim != 2 or vectors.shape[1] != self.dimension:
            raise ValueError("Embedding dimensions do not match.")

        self.index.add(vectors)
        self.chunks.extend(chunks)

    def search(self, query_embedding, top_k=4):
        if self.index.ntotal == 0:
            return []

        query = np.asarray(
            query_embedding, dtype="float32"
        ).reshape(1, -1)

        scores, indices = self.index.search(
            query, min(top_k, self.index.ntotal)
        )

        results = []

        for score, idx in zip(scores[0], indices[0]):
            if idx == -1:
                continue

            result = self.chunks[idx].copy()
            result["similarity"] = float(score)
            results.append(result)

        return results

    def save(self, directory="storage"):
        directory = Path(directory)
        directory.mkdir(parents=True, exist_ok=True)

        faiss.write_index(
            self.index, str(directory / "faiss.index")
        )

        with open(directory / "chunks.json", "w", encoding="utf-8") as f:
            json.dump(self.chunks, f, ensure_ascii=False, indent=2)

    @classmethod
    def load(cls, directory="storage"):
        directory = Path(directory)

        store = cls()

        store.index = faiss.read_index(
            str(directory / "faiss.index")
        )

        with open(directory / "chunks.json", "r", encoding="utf-8") as f:
            store.chunks = json.load(f)

        store.dimension = store.index.d

        return store
