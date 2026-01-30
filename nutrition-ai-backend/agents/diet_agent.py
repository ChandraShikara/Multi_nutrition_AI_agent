print(">>> DIET AGENT MODULE LOADED <<<")

from services.llm import llm
import json
import os
import re
from langchain_core.messages import HumanMessage, SystemMessage

BASE_DIR = os.path.dirname(os.path.dirname(__file__))

PROMPT = open(
    os.path.join(BASE_DIR, "prompts", "diet_prompt.txt"),
    encoding="utf-8"
).read().strip()


def _extract_json(text: str):
    """
    Extracts the FIRST valid JSON object from text.
    Never crashes the server.
    """
    match = re.search(r"\{[\s\S]*\}", text)
    if not match:
        raise ValueError("No JSON found in LLM output")

    candidate = match.group(0)

    # normalize quotes
    candidate = candidate.replace("'", '"')

    return json.loads(candidate)


def recommend(profile: dict):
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
