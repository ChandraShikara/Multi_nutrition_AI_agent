from services.llm import llm
from langchain_core.messages import HumanMessage
import json
import os

PROMPT = open(
    os.path.join(os.path.dirname(__file__), "..", "prompts", "router_prompt.txt"),
    encoding="utf-8"
).read()

def route(user_input: str) -> str:
    response = llm.invoke([
        HumanMessage(content=PROMPT.replace("{input}", user_input))
    ])

    data = json.loads(response.content)
    return data["route"]
