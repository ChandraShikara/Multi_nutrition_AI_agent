from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
from dotenv import load_dotenv
import os

load_dotenv()

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
    api_key=os.getenv("GROQ_API_KEY"),
)

BASE_DIR = os.path.dirname(__file__)

SYSTEM_PROMPT = open(
    os.path.join(BASE_DIR, "..", "prompts", "ask_ai_prompt.txt"),
    encoding="utf-8"
).read().strip()


def answer(question: str, context: str = "") -> str:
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