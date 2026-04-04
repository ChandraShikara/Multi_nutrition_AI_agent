from sentence_transformers import SentenceTransformer
from Db import knowledge_base_collection
import uuid
import numpy as np

model = SentenceTransformer("all-MiniLM-L6-v2")


def embed_text(text: str) -> list:
    return model.encode(text).tolist()


def add_document(text: str) -> None:
    """Add a fact to the knowledge base with its embedding vector."""
    knowledge_base_collection.insert_one({
        "_id":       str(uuid.uuid4()),
        "text":      text,
        "embedding": embed_text(text),
    })


def cosine_similarity(a, b) -> float:
    a = np.array(a)
    b = np.array(b)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(np.dot(a, b) / (norm_a * norm_b))


def search_documents(query: str, top_k: int = 4, min_score: float = 0.3) -> list:
    """
    Search knowledge_base using cosine similarity.
    Returns top_k most relevant facts above min_score threshold.
    Returns empty list if knowledge base is empty (graceful degradation).
    """
    try:
        query_embedding = embed_text(query)
        cursor = knowledge_base_collection.find(filter={})

        scored = []
        for doc in cursor:
            emb = doc.get("embedding")
            if emb:
                score = cosine_similarity(query_embedding, emb)
                if score >= min_score:
                    scored.append((score, doc["text"]))

        scored.sort(reverse=True, key=lambda x: x[0])
        results = [text for _, text in scored[:top_k]]

        if results:
            print(f"[RAG] found {len(results)} relevant facts for: '{query[:50]}'")
        else:
            print(f"[RAG] no relevant facts found (knowledge base may be empty)")

        return results

    except Exception as e:
        print(f"[RAG] search error: {e}")
        return []


def get_document_count() -> int:
    """Return how many documents are in the knowledge base."""
    try:
        count = 0
        for _ in knowledge_base_collection.find(filter={}):
            count += 1
        return count
    except Exception:
        return 0