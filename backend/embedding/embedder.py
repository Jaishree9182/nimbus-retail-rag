
from sentence_transformers import SentenceTransformer

MODEL_NAME = "all-MiniLM-L6-v2"

# Load the model once and reuse it.
model = SentenceTransformer(MODEL_NAME)


def generate_embeddings(texts):
    """Convert a list of text chunks into normalized embeddings."""

    if not texts:
        return []

    embeddings = model.encode(
        texts,
        batch_size=32,
        show_progress_bar=False,
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    return embeddings
