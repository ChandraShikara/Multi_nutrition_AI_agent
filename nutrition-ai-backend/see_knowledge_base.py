"""
seed_knowledge_base.py
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Run this ONCE before starting the server.
It populates the Astra DB knowledge_base collection
with 60+ nutrition facts so the RAG agent has real
evidence to retrieve and attach to AI answers.

Usage:
    python seed_knowledge_base.py

After running, the Ask AI coach will give
evidence-grounded answers instead of pure LLM output.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"""

from rag import add_document
from Db import knowledge_base_collection

KNOWLEDGE_BASE = [

    # ── Protein & Macros ─────────────────────────────────────────────────
    "Protein requirement for muscle gain is 1.6 to 2.2 grams per kilogram of body weight per day.",
    "For fat loss, a calorie deficit of 300 to 500 kcal per day is recommended for sustainable weight loss.",
    "Carbohydrates are the primary energy source for the brain and muscles during exercise.",
    "Dietary fat is essential for hormone production, vitamin absorption, and cell membrane integrity.",
    "Complete proteins contain all nine essential amino acids and are found in eggs, meat, dairy, soy, and quinoa.",
    "Incomplete proteins lack one or more essential amino acids. Combining rice with dal provides a complete protein profile.",
    "For endurance athletes, carbohydrate intake of 5 to 7 grams per kilogram body weight per day is recommended.",
    "A sedentary adult needs approximately 0.8 grams of protein per kilogram of body weight per day.",

    # ── Indian Foods ─────────────────────────────────────────────────────
    "Dal rice is a nutritionally complete meal providing all essential amino acids when consumed together.",
    "Idli is a low-calorie fermented food — 2 idlis contain approximately 130 kcal and are easy to digest.",
    "Chapati made from whole wheat atta contains about 70 kcal and 2g protein per medium chapati.",
    "Rajma (kidney beans) contains 127 kcal per 100g and is an excellent vegetarian protein source with 9g protein.",
    "Paneer contains approximately 265 kcal and 18g protein per 100g but is high in saturated fat.",
    "Brown rice has a lower glycemic index than white rice and contains more fiber, making it better for fat loss.",
    "Moong dal is one of the lightest and most easily digestible legumes with approximately 104 kcal per 100g cooked.",
    "Sambar is a nutritious lentil-based soup rich in fiber, protein, and vegetables, approximately 100 kcal per cup.",
    "Curd (yogurt) is a probiotic food that supports gut health and contains approximately 60 kcal per 100g.",
    "Coconut chutney contains approximately 150 kcal per 50g serving due to its high fat content from coconut.",
    "Poha (flattened rice) is a light breakfast option containing approximately 250 kcal per serving with vegetables.",
    "Upma made from rava contains approximately 200 kcal per serving and is a good source of B vitamins.",

    # ── Dietary Restrictions ─────────────────────────────────────────────
    "Lactose intolerance requires avoiding all dairy products including milk, curd, paneer, cheese, butter, and whey protein.",
    "Vegetarian diet excludes all meat, poultry, and seafood but may include dairy and eggs depending on the variant.",
    "Vegan diet excludes all animal products including dairy, eggs, honey, and any animal-derived ingredients.",
    "Gluten intolerance or celiac disease requires avoiding wheat, barley, rye, and any products containing maida or atta.",
    "For lactose intolerance, calcium can be obtained from fortified plant milk, broccoli, almonds, and sesame seeds.",
    "Soya milk, almond milk, and oat milk are good dairy-free alternatives for people with lactose intolerance.",
    "Tofu is an excellent lactose-free and vegetarian protein source containing 8g protein and 76 kcal per 100g.",
    "For vegetarians, iron absorption can be improved by consuming vitamin C rich foods alongside iron-rich foods like spinach.",

    # ── Weight Management ────────────────────────────────────────────────
    "The Mifflin-St Jeor equation is the most accurate formula for calculating BMR: 10W + 6.25H - 5A + 5 for males.",
    "Total Daily Energy Expenditure (TDEE) = BMR multiplied by activity factor (1.2 sedentary, 1.55 moderate, 1.725 active).",
    "A deficit of 500 kcal per day results in approximately 0.5 kg of fat loss per week.",
    "Muscle gain requires a calorie surplus of 200 to 400 kcal above TDEE combined with resistance training.",
    "High protein diets (25-35% of calories) increase satiety and preserve muscle mass during fat loss.",
    "Fiber intake of 25 to 35 grams per day promotes satiety, improves gut health, and helps regulate blood sugar.",
    "Drinking 500ml of water before meals can reduce calorie intake and support fat loss.",
    "Sleep deprivation increases hunger hormones (ghrelin) and decreases satiety hormones (leptin), leading to overeating.",

    # ── Micronutrients ───────────────────────────────────────────────────
    "Vitamin D deficiency is common in India due to limited sun exposure. Foods: fatty fish, egg yolk, fortified milk.",
    "Iron deficiency anemia is common, especially in women. Sources: spinach, lentils, red meat, fortified cereals.",
    "Vitamin B12 is found almost exclusively in animal products. Vegetarians should consider supplementation.",
    "Calcium is essential for bone health. Adults need 1000mg per day. Sources: milk, curd, paneer, ragi, sesame.",
    "Magnesium supports muscle function and sleep quality. Sources: nuts, seeds, dark chocolate, leafy greens.",
    "Zinc is important for immunity and testosterone production. Sources: meat, shellfish, legumes, seeds, nuts.",
    "Potassium supports heart health and muscle function. Sources: banana, sweet potato, beans, spinach.",
    "Omega-3 fatty acids reduce inflammation and support brain health. Sources: flaxseeds, walnuts, chia seeds, fatty fish.",

    # ── Exercise and Nutrition ───────────────────────────────────────────
    "Pre-workout meal should be consumed 1 to 2 hours before exercise: carbs + moderate protein, low fat.",
    "Post-workout meal within 30 to 60 minutes is critical for muscle recovery: protein + carbohydrates.",
    "Creatine monohydrate is the most researched and safe supplement for strength and muscle gain: 3 to 5g per day.",
    "Whey protein is a fast-digesting protein ideal for post-workout recovery but must be avoided in lactose intolerance.",
    "For endurance sports like running, consume 30 to 60g of carbohydrates per hour of exercise.",
    "Dehydration of just 2% body weight can impair athletic performance and cognitive function.",
    "Hydration recommendation: minimum 2.5 to 3 liters of water per day, more in hot climates or with high activity.",

    # ── Medical Conditions ───────────────────────────────────────────────
    "Type 2 diabetes management requires limiting simple carbohydrates, increasing fiber, and monitoring portion sizes.",
    "PCOS (polycystic ovarian syndrome) is managed with a low glycemic index diet, reducing refined carbs and sugar.",
    "Hypothyroidism patients should avoid excessive raw cruciferous vegetables like cauliflower and cabbage.",
    "High blood pressure management includes reducing sodium intake to below 2300mg per day and increasing potassium.",
    "Irritable Bowel Syndrome (IBS) patients may benefit from a low-FODMAP diet to reduce digestive symptoms.",
    "Fatty liver disease management involves avoiding alcohol, reducing refined carbs, and increasing vegetables.",

    # ── Food Safety and Timing ───────────────────────────────────────────
    "Eating within a time-restricted window (16:8 intermittent fasting) can support fat loss without severe calorie restriction.",
    "Late night eating after 10 PM is associated with poorer metabolic outcomes due to circadian rhythm disruption.",
    "Small, frequent meals every 3 to 4 hours help maintain stable blood sugar and prevent overeating.",
    "Cooking methods matter: steaming and boiling retain more nutrients than deep frying.",
    "Adding a tablespoon of ghee to dal or rice adds approximately 120 kcal and provides fat-soluble vitamin absorption.",

    # ── Common Misconceptions ────────────────────────────────────────────
    "Eating fat does not directly cause fat gain. Excess calories from any macronutrient cause fat storage.",
    "Rice is not inherently fattening. Portion size and overall calorie balance determine weight outcomes.",
    "Skipping meals does not speed up fat loss and often leads to overeating at the next meal.",
    "Fruit sugar (fructose) in whole fruit is not harmful due to the fiber content slowing absorption.",
    "Protein does not damage kidneys in healthy individuals. Concerns apply only to those with pre-existing kidney disease.",
]


def seed():
    print("\nChecking existing knowledge base...")
    existing = list(knowledge_base_collection.find(filter={}, limit=1))
    if existing:
        print(f"  Knowledge base already has documents. Delete them first if you want to re-seed.")
        print("  To clear: run python reset_db.py then run this script again.")
        return

    print(f"Seeding {len(KNOWLEDGE_BASE)} nutrition facts into Astra DB...\n")

    success = 0
    for i, fact in enumerate(KNOWLEDGE_BASE):
        try:
            add_document(fact)
            success += 1
            print(f"  [{i+1:2d}/{len(KNOWLEDGE_BASE)}] {fact[:70]}...")
        except Exception as e:
            print(f"  [{i+1:2d}] FAILED: {e}")

    print(f"\n✅ Done. {success}/{len(KNOWLEDGE_BASE)} facts added to knowledge_base.")
    print("The RAG agent will now retrieve relevant facts when users ask questions.\n")


if __name__ == "__main__":
    seed()