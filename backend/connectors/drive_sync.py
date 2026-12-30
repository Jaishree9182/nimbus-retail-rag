
import os
from pathlib import Path

import numpy as np
from dotenv import load_dotenv

from connectors.google_drive import (
    get_drive_service,
    list_drive_files,
    download_file_content
)
from processing.document_loader import extract_text
from processing.chunker import chunk_text
from embedding.embedder import generate_embeddings
from search.vector_store import VectorStore
from storage.registry import load_registry, save_registry


BASE_DIR = Path(__file__).resolve().parent.parent
STORAGE_DIR = BASE_DIR / "storage"

load_dotenv(BASE_DIR / ".env")

DRIVE_FOLDER_ID = os.getenv("GOOGLE_DRIVE_FOLDER_ID")

if not DRIVE_FOLDER_ID:
    raise ValueError("GOOGLE_DRIVE_FOLDER_ID is missing from .env")


def sync_drive():
    service = get_drive_service()

    print("Connecting to Google Drive...")
    files = list_drive_files(service, DRIVE_FOLDER_ID)

    print("Files discovered:", len(files))

    old_registry = load_registry()

    index_path = STORAGE_DIR / "faiss.index"
    chunks_path = STORAGE_DIR / "chunks.json"

    if index_path.exists() and chunks_path.exists():
        old_store = VectorStore.load(STORAGE_DIR)
        old_chunks = old_store.chunks

        old_vectors = [
            old_store.index.reconstruct(i)
            for i in range(old_store.index.ntotal)
        ]
    else:
        old_chunks = []
        old_vectors = []

    old_documents = {}

    for index, chunk in enumerate(old_chunks):
        doc_id = chunk["doc_id"]

        old_documents.setdefault(doc_id, []).append(
            (chunk, old_vectors[index])
        )

    new_registry = {}
    final_chunks = []
    final_vectors = []

    stats = {
        "new": 0,
        "updated": 0,
        "unchanged": 0,
        "renamed": 0,
        "deleted": 0,
        "skipped": 0,
        "failed": 0
    }

    current_ids = {file["id"] for file in files}

    for file_metadata in files:
        file_id = file_metadata["id"]
        file_name = file_metadata["name"]
        folder_path = file_metadata.get("folder_path", "")
        mime_type = file_metadata["mimeType"]
        modified_time = file_metadata.get("modifiedTime")
        checksum = file_metadata.get("md5Checksum")

        previous = old_registry.get(file_id, {})

        same_content = (
            previous.get("modified_time") == modified_time
            and previous.get("file_name") == file_name
        )     

      
        if same_content:
            print(f"Unchanged: {file_name}")

            if file_id in old_documents:
                for chunk, vector in old_documents[file_id]:
                    final_chunks.append(chunk)
                    final_vectors.append(vector)

            new_registry[file_id] = previous.copy()
            new_registry[file_id]["md5_checksum"] = checksum
            new_registry[file_id]["folder_path"] = folder_path

            stats["unchanged"] += 1
            continue

        is_new = file_id not in old_registry

        if is_new:
            stats["new"] += 1
        elif previous.get("file_name") != file_name:
            stats["renamed"] += 1
        else:
            stats["updated"] += 1

        print(f"\nProcessing: {file_name}")

        try:
            content = download_file_content(service, file_metadata)
            extracted = extract_text(file_metadata, content)

            if extracted["status"] != "success":
                print("Skipped:", extracted["status"])

                new_registry[file_id] = {
                    "file_name": file_name,
                    "folder_path": folder_path,
                    "mime_type": mime_type,
                    "modified_time": modified_time,
                    "md5_checksum": checksum,
                    "status": extracted["status"],
                    "chunk_count": 0
                }

                stats["skipped"] += 1
                continue

            chunks = chunk_text(
                extracted["text"],
                doc_id=file_id,
                file_name=file_name,
                folder_path=folder_path
            )

            texts = [chunk["text"] for chunk in chunks]
            embeddings = generate_embeddings(texts)

            final_chunks.extend(chunks)
            final_vectors.extend(embeddings)

            new_registry[file_id] = {
                "file_name": file_name,
                "folder_path": folder_path,
                "mime_type": mime_type,
                "modified_time": modified_time,
                "md5_checksum": checksum,
                "status": "indexed",
                "chunk_count": len(chunks)
            }

            print("Chunks created:", len(chunks))

        except Exception as error:
            print(f"Failed to process {file_name}: {error}")

            # Preserve previously indexed data if processing fails.
            if file_id in old_documents:
                for chunk, vector in old_documents[file_id]:
                    chunk = chunk.copy()
                    final_chunks.append(chunk)
                    final_vectors.append(vector)

            new_registry[file_id] = {
                **previous,
                "file_name": file_name,
                "status": "error",
                "error": str(error)
            }

            stats["failed"] += 1

    deleted_ids = set(old_registry) - current_ids

    for file_id in deleted_ids:
        print("Deleted from Drive:", old_registry[file_id]["file_name"])
        stats["deleted"] += 1

    print("\nBuilding updated FAISS index...")

    store = VectorStore(dimension=384)

    if final_chunks:
        vectors = np.asarray(final_vectors, dtype="float32")
        store.add(vectors, final_chunks)

    store.save(STORAGE_DIR)
    save_registry(new_registry)

    result = {
        "total_files": len(files),
        **stats,
        "total_chunks": len(final_chunks),
        "total_vectors": store.index.ntotal
    }

    print("\nSync completed:")
    print(result)

    return result
