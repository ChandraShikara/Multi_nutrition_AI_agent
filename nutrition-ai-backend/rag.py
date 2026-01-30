from sentence_transformers import SentenceTransformer
from db import knowledge_base_collection
import uuid
import numpy as np

# Load embedding model
model = SentenceTransformer("all-MiniLM-L6-v2")  # 384-dim

def embed_text(text: str):
    return model.encode(text).tolist()

def add_document(text: str):
    """Add a document to knowledge_base with embedding"""
    knowledge_base_collection.insert_one({
        "_id": str(uuid.uuid4()),
        "text": text,
        "embedding": embed_text(text)
    })

def cosine_similarity(a, b):
    a = np.array(a)
    b = np.array(b)
    return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))

def search_documents(query: str, top_k: int = 3):
    """Search knowledge_base using cosine similarity"""
    query_embedding = embed_text(query)

    # Fetch all documents
    cursor = knowledge_base_collection.find(filter={})
    
    scored_docs = []
    for doc in cursor:
        doc_embedding = doc.get("embedding")
        if doc_embedding:
            score = cosine_similarity(query_embedding, doc_embedding)
            scored_docs.append((score, doc["text"]))
    
    # Sort descending and return top_k
    scored_docs.sort(reverse=True, key=lambda x: x[0])
    return [text for _, text in scored_docs[:top_k]]
