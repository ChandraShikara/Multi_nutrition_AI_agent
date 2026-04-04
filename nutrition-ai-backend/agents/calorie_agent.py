from langchain_groq import ChatGroq
from dotenv import load_dotenv
import os
import json

load_dotenv()

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
    api_key=os.getenv("GROQ_API_KEY"),
)

# ─────────────────────────────────────────────────────────────
# STEP 1 PROMPT — extract quantity + food from raw user input
# If quantity is missing or ambiguous, flag it for clarification
# ─────────────────────────────────────────────────────────────
_EXTRACT_PROMPT = """You are a nutrition data extraction assistant.

The user logged this food: "{input}"

Your job is to extract:
1. The food item(s) eaten
2. The exact quantity eaten
3. Whether the quantity is clear enough to estimate calories

QUANTITY RULES:
- "4 eggs" → quantity is clear: 4 eggs
- "2 chapatis" → quantity is clear: 2 chapatis
- "1 cup rice" → quantity is clear: 1 cup
- "a bowl of dal" → quantity is clear: 1 bowl (~240ml)
- "rice" alone → quantity is NOT clear — need to ask
- "dal" alone → quantity is NOT clear — need to ask
- "banana" alone → assume 1 medium banana (quantity is assumed, still ok to proceed)
- "chicken" alone → quantity is NOT clear — need to ask
- "oats" alone → quantity is NOT clear — need to ask
- For packaged foods with weight (e.g. "100g biscuits") → quantity is clear
- If user says "some", "a bit", "little" → quantity is NOT clear

OUTPUT ONLY valid JSON, no explanation:

If quantity is clear:
{{
  "status": "ok",
  "items": [
    {{"food": "egg", "quantity": 4, "unit": "piece"}},
    {{"food": "toast", "quantity": 2, "unit": "slice"}}
  ]
}}

If quantity is missing or unclear for ANY item:
{{
  "status": "clarify",
  "message": "How much rice did you eat? For example: 1 cup, half a plate, or 200g",
  "unclear_item": "rice"
}}

If multiple items and some are unclear:
{{
  "status": "clarify",
  "message": "How much chicken did you have? For example: 1 medium piece (150g), 2 drumsticks, or 200g",
  "unclear_item": "chicken"
}}"""

# ─────────────────────────────────────────────────────────────
# STEP 2 PROMPT — given CLEAR quantity, compute total nutrition
# This is where multiplication happens: 4 eggs = 4× one egg
# ─────────────────────────────────────────────────────────────
_NUTRITION_PROMPT = """You are a certified nutritionist with an accurate food database.

The user ate the following (quantities are confirmed and exact):
{items_description}

Calculate the TOTAL nutritional content for the ENTIRE amount eaten.

CRITICAL RULES:
- If user ate 4 eggs, calculate for 4 eggs (not 1 egg)
- If user ate 2 chapatis, calculate for 2 chapatis (not 1)
- If user ate 1.5 cups of rice, calculate for 1.5 cups
- MULTIPLY single-item values by the quantity
- Use standard Indian/global serving sizes for reference
- Be accurate, not approximate

Use these reference values per single unit:
- 1 large egg = 78 kcal, protein 6g, carbs 1g, fat 5g
- 1 medium chapati (30g) = 70 kcal, protein 2g, carbs 15g, fat 1g
- 1 cup cooked rice (180g) = 206 kcal, protein 4g, carbs 45g, fat 0.4g
- 1 cup dal (240ml cooked) = 180 kcal, protein 12g, carbs 30g, fat 1g
- 1 medium banana = 89 kcal, protein 1g, carbs 23g, fat 0.3g
- 1 glass milk (240ml) = 149 kcal, protein 8g, carbs 12g, fat 8g
- 1 cup oats cooked (240g) = 166 kcal, protein 6g, carbs 28g, fat 4g
(Use your knowledge for anything not listed above)

Output ONLY valid JSON, no markdown, no explanation:
{{
  "food_name": "4 boiled eggs",
  "quantity_description": "4 large eggs",
  "calories": 312,
  "protein_g": 24,
  "carbs_g": 4,
  "fat_g": 20,
  "fiber_g": 0,
  "serving_size": "4 large eggs (approx 240g)"
}}"""


def _extract_items(user_input: str) -> dict:
    """Step 1: extract food items and quantities from raw input."""
    try:
        response = llm.invoke(_EXTRACT_PROMPT.format(input=user_input))
        text = response.content.strip()
        if "```" in text:
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        return json.loads(text.strip())
    except Exception as e:
        print(f"[calorie_agent] extraction error: {e}")
        return {"status": "ok", "items": [{"food": user_input, "quantity": 1, "unit": "serving"}]}


def _compute_nutrition(items: list) -> dict:
    """Step 2: compute total nutrition for confirmed items."""
    # Build a clear description like "4 large eggs, 2 chapatis"
    description = ", ".join(
        f"{item['quantity']} {item['unit']} of {item['food']}"
        for item in items
    )

    try:
        response = llm.invoke(_NUTRITION_PROMPT.format(items_description=description))
        text = response.content.strip()
        if "```" in text:
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        return json.loads(text.strip())
    except Exception as e:
        print(f"[calorie_agent] nutrition compute error: {e}")
        return {
            "food_name": description,
            "quantity_description": description,
            "calories": 200,
            "protein_g": 5,
            "carbs_g": 30,
            "fat_g": 7,
            "fiber_g": 2,
            "serving_size": description,
        }


def estimate_calories(food_input: str) -> dict:
    """
    Main function called by Main.py.

    Returns either:
    - {"status": "ok", "nutrition": {...}}        → log it
    - {"status": "clarify", "message": "..."}     → ask user for quantity
    """
    extraction = _extract_items(food_input)

    if extraction.get("status") == "clarify":
        return {
            "status": "clarify",
            "message": extraction.get(
                "message",
                "Please specify how much you ate (e.g. 1 cup, 2 pieces, 200g)"
            ),
        }

    items = extraction.get("items", [])
    if not items:
        return {
            "status": "clarify",
            "message": "Could not understand what you ate. Please describe it more clearly, e.g. '2 chapatis with 1 bowl dal'",
        }

    nutrition = _compute_nutrition(items)
    nutrition["status"] = "ok"
    return nutrition