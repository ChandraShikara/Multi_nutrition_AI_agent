from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from models import UserProfile, NutritionLog
from db import user_profile_collection, nutrition_logs_collection
from rag import search_documents, add_document
import uuid
from agents.router_agent import route
from agents.ask_ai_agent import answer as ask_answer
from agents.rag_agent import answer_with_rag
import json


# 🔥 IMPORT MODULE (NOT FUNCTION)
import agents.diet_agent as diet_agent

print(">>> MAIN APP LOADED <<<")

app = FastAPI()

# -------------------- CORS --------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000"
       
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------- HEALTH --------------------
@app.get("/health")
def health():
    return {"status": "ok"}

# -------------------- PROFILE --------------------
@app.post("/profile/save")
def save_profile(profile: UserProfile):
    # 1️⃣ Save / overwrite profile
    user_profile_collection.update_one(
        {"_id": profile.user_id},
        {"$set": profile.dict(exclude={"user_id"})},
        upsert=True
    )

    # 2️⃣ CLEAR old nutrition logs for this user
    nutrition_logs_collection.delete_many(
        {"user_id": profile.user_id}
    )

    return {"message": "Profile saved successfully"}



@app.get("/profile/{user_id}")
def get_profile(user_id: str):
    profile = user_profile_collection.find_one({"_id": user_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    profile["user_id"] = profile.pop("_id")
    return profile

@app.post("/nutrition/log")
def save_log(log: dict):
    nutrition_logs_collection.insert_one({
        "_id": str(uuid.uuid4()),
        **log
    })
    return {"status": "saved"}

@app.get("/nutrition/log/{user_id}")
def get_logs(user_id: str):
    cursor = nutrition_logs_collection.find({"user_id": user_id})
    logs = []

    for doc in cursor:
        doc.pop("_id", None)  # remove _id safely
        logs.append(doc)

    return logs


# ---------- DIET ----------
@app.post("/diet/recommend")
def recommend(profile: dict):
    return diet_agent.recommend(profile)

# ---------- ASK AI ----------
@app.post("/ask-ai")
def ask_ai(payload: dict):
    if "user_id" not in payload or "question" not in payload:
        raise HTTPException(status_code=400, detail="Invalid request")

    profile = user_profile_collection.find_one({"_id": payload["user_id"]})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    logs = list(
        nutrition_logs_collection
        .find({"user_id": payload["user_id"]})
        .limit(5)
    )

    rag_context = []
    try:
        rag_context = search_documents(payload["question"])
    except Exception:
        rag_context = []

    context = {
        "profile": profile,
        "logs": logs,
        "rag": rag_context
    }

    answer = ask_answer(
        payload["question"],
        json.dumps(context, default=str)
    )

    return {"answer": answer}
