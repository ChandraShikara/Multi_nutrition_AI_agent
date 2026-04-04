print(">>> DIET AGENT MODULE LOADED <<<")

from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
from dotenv import load_dotenv
import os
import json
import re

load_dotenv()

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
    api_key=os.getenv("GROQ_API_KEY"),
)

BASE_DIR = os.path.dirname(os.path.dirname(__file__))

PROMPT = open(
    os.path.join(BASE_DIR, "prompts", "diet_prompt.txt"),
    encoding="utf-8"
).read().strip()


def _extract_json(text: str) -> dict:
    """Extract the first valid JSON object from text. Never crashes the server."""
    match = re.search(r"\{[\s\S]*\}", text)
    if not match:
        raise ValueError("No JSON found in LLM output")

    candidate = match.group(0)
    candidate = candidate.replace("'", '"')
    return json.loads(candidate)


def recommend(profile: dict) -> dict:
    print(">>> DIET AGENT FUNCTION CALLED <<<")

    messages = [
        SystemMessage(
            content=(
                "You are a strict JSON API.\n"
                "You MUST return ONLY valid JSON.\n"
                "No explanations. No markdown. No code blocks.\n"
                "If you violate this, the response is invalid."
            )
        ),
        HumanMessage(
            content=f"""
{PROMPT}

User profile (JSON):
{json.dumps(profile)}
"""
        )
    ]

    response = llm.invoke(messages)
    raw_output = response.content
    print(">>> RAW LLM OUTPUT <<<")
    print(raw_output)

    return _extract_json(raw_output)