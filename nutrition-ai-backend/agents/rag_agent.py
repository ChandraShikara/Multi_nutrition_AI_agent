from rag import search_documents

def answer_with_rag(question: str):
    docs = search_documents(question)

    if not docs:
        return "I don't have enough information to answer that."

    context = "\n".join(docs)

    return f"""
Based on available nutrition knowledge:
{context}

Answer the question clearly and briefly.
"""
