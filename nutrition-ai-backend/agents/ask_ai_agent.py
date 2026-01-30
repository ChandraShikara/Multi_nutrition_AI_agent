from services.llm import llm
from langchain_core.messages import HumanMessage, SystemMessage
import os

BASE_DIR = os.path.dirname(__file__)

SYSTEM_PROMPT = open(
    os.path.join(BASE_DIR, "..", "prompts", "ask_ai_prompt.txt"),
    encoding="utf-8"
).read().strip()

def answer(question: str, context: str = ""):
    messages = [
        SystemMessage(content=SYSTEM_PROMPT),
        HumanMessage(content=f"""
Context:
{context}

Question:
{question}
""")
    ]

    response = llm.invoke(messages)
    return response.content.strip()
