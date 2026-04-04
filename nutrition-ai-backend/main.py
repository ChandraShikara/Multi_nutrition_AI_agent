from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import uuid
import json
import os
from datetime import date

load_dotenv()

from Models import RegisterRequest, LoginRequest, UserProfile, FoodLogRequest
from Db import users_collection, user_profile_collection, nutrition_logs_collection
from Auth import hash_password, verify_password, create_token, decode_token
import agents.diet_agent as diet_agent
from agents.ask_ai_agent import answer as ask_answer
from agents.calorie_agent import estimate_calories
from rag import search_documents, get_document_count

print(">>> Nutrition AI Backend — loaded <<<")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_current_user(authorization: str | None) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    token = authorization.split(" ", 1)[1]
    try:
        return decode_token(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Token expired or invalid — please log in again")


@app.get("/health")
def health():
    kb_count = get_document_count()
    return {"status": "ok", "knowledge_base_docs": kb_count}


@app.post("/auth/register")
def register(req: RegisterRequest):
    existing = users_collection.find_one({"username": req.username.strip()})
    if existing:
        raise HTTPException(status_code=400, detail="Username already taken")

    user_id = str(uuid.uuid4())
    users_collection.insert_one({
        "_id":      user_id,
        "username": req.username.strip(),
        "password": hash_password(req.password),
        "email":    (req.email or "").strip(),
    })

    token = create_token(user_id, req.username)
    return {"token": token, "user_id": user_id, "username": req.username}


@app.post("/auth/login")
def login(req: LoginRequest):
    user = users_collection.find_one({"username": req.username.strip()})
    if not user or not verify_password(req.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    token = create_token(user["_id"], req.username)
    return {"token": token, "user_id": user["_id"], "username": req.username}


@app.post("/profile/save")
def save_profile(profile: UserProfile, authorization: str = Header(None)):
    get_current_user(authorization)
    user_profile_collection.update_one(
        {"_id": profile.user_id},
        {"$set": profile.dict(exclude={"user_id"})},
        upsert=True,
    )
    return {"message": "Profile saved successfully"}


@app.get("/profile/{user_id}")
def get_profile(user_id: str, authorization: str = Header(None)):
    get_current_user(authorization)
    profile = user_profile_collection.find_one({"_id": user_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    profile["user_id"] = profile.pop("_id")
    return profile


# ══════════════════════════════════════════════
# NUTRITION LOG — handles clarification flow
# Returns status "clarify" if quantity unclear
# Returns status "saved" when logged successfully
# ══════════════════════════════════════════════
@app.post("/nutrition/log")
def log_food(req: FoodLogRequest, authorization: str = Header(None)):
    get_current_user(authorization)

    result = estimate_calories(req.food_name)

    # ── Agent needs quantity clarification ──
    if result.get("status") == "clarify":
        return {
            "status":  "clarify",
            "message": result["message"],
        }

    # ── All good — save to DB ──
    log_date = req.date or str(date.today())
    log_id   = str(uuid.uuid4())

    doc = {
        "_id":          log_id,
        "log_id":       log_id,
        "user_id":      req.user_id,
        "date":         log_date,
        "food_name":    result.get("food_name", req.food_name),
        "calories":     result.get("calories", 0),
        "protein_g":    result.get("protein_g", 0),
        "carbs_g":      result.get("carbs_g", 0),
        "fat_g":        result.get("fat_g", 0),
        "fiber_g":      result.get("fiber_g", 0),
        "serving_size": result.get("serving_size", "as eaten"),
        "quantity_description": result.get("quantity_description", req.food_name),
    }
    nutrition_logs_collection.insert_one(doc)

    return {"status": "saved", "nutrition": result}


@app.get("/nutrition/log/{user_id}")
def get_logs(user_id: str, authorization: str = Header(None)):
    get_current_user(authorization)

    cursor = nutrition_logs_collection.find({"user_id": user_id})
    logs = []
    for doc in cursor:
        doc["log_id"] = doc.get("log_id") or doc.get("_id")
        doc.pop("_id", None)
        logs.append(doc)

    logs.sort(key=lambda x: x.get("date", ""), reverse=True)
    return logs


@app.delete("/nutrition/log/delete/{log_id}")
def delete_log(log_id: str, authorization: str = Header(None)):
    get_current_user(authorization)
    nutrition_logs_collection.delete_one({"_id": log_id})
    return {"status": "deleted", "log_id": log_id}


@app.post("/diet/recommend")
def recommend(profile: dict, authorization: str = Header(None)):
    get_current_user(authorization)

    user_id = profile.get("user_id")
    if user_id:
        recent_logs = list(nutrition_logs_collection.find({"user_id": user_id}).limit(15))
        profile["recent_food_log"] = [
            {"food": l.get("food_name"), "calories": l.get("calories"), "date": l.get("date")}
            for l in recent_logs
        ]

    return diet_agent.recommend(profile)


@app.post("/ask-ai")
def ask_ai(payload: dict, authorization: str = Header(None)):
    get_current_user(authorization)

    if "user_id" not in payload or "question" not in payload:
        raise HTTPException(status_code=400, detail="Missing user_id or question")

    profile = user_profile_collection.find_one({"_id": payload["user_id"]})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found — please set up your profile first")

    logs = list(nutrition_logs_collection.find({"user_id": payload["user_id"]}).limit(10))

    # ── RAG retrieval — now actually works after seeding ──
    rag_context = []
    try:
        rag_context = search_documents(payload["question"], top_k=4)
    except Exception as e:
        print(f"[ask-ai] RAG failed: {e}")
        rag_context = []

    context = {
        "profile":     profile,
        "recent_logs": logs,
        "rag_facts":   rag_context,   # renamed from "rag" for clarity in prompt
    }

    answer = ask_answer(payload["question"], json.dumps(context, default=str))
    return {"answer": answer}