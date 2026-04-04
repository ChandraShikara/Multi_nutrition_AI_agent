# NutriCoach AI — Multi-Agent Personalized Nutrition System

A multi-agent AI framework for personalized nutritional analysis and dietary guidance.  
Built with React, FastAPI, Groq LLaMA 3.1, Astra DB, and RAG-based knowledge retrieval.

---

## What It Does

- **Smart Food Logging** — Type what you ate in plain English. AI estimates calories, protein, carbs, fat, and fiber automatically. Understands quantities — "4 eggs" returns macros for 4 eggs, not 1.
- **Personalized Diet Plans** — Generates breakfast, lunch, dinner, and snacks based on your body metrics, fitness goals, and actual food history.
- **AI Nutrition Coach** — Ask anything about your diet. Answers are grounded in a RAG knowledge base and personalized to your profile.
- **Secure Per-User Profiles** — JWT authentication + bcrypt password hashing. Every user's data is completely isolated.
- **Nutrition History** — Full log of everything you've eaten with macro breakdown. Delete wrong entries with one click.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6 |
| Backend | FastAPI (Python) |
| LLM | Groq LLaMA 3.1 8B Instant |
| Database | Astra DB (DataStax cloud NoSQL) |
| Auth | JWT (PyJWT) + bcrypt |
| RAG | Sentence Transformers (all-MiniLM-L6-v2) + cosine similarity |
| LLM Framework | LangChain + LangChain-Groq |

---

## Project Structure

```
multi_nutrition_ai_agent/
│
├── nutrition-ai-backend/
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── ask_ai_agent.py       # AI coach — answers user questions
│   │   ├── calorie_agent.py      # Estimates macros from food description
│   │   ├── diet_agent.py         # Generates personalized meal plans
│   │   └── router_agent.py       # Classifies user intent (future use)
│   ├── prompts/
│   │   ├── ask_ai_prompt.txt     # System prompt for AI coach
│   │   └── diet_prompt.txt       # System prompt for diet agent
│   ├── .env                      # Environment variables (not committed)
│   ├── Auth.py                   # JWT + bcrypt authentication
│   ├── Db.py                     # Astra DB connection + collections
│   ├── Main.py                   # FastAPI routes
│   ├── Models.py                 # Pydantic request models
│   ├── rag.py                    # RAG search + document embedding
│   ├── reset_db.py               # Utility: wipe all collections
│   └── seed_knowledge_base.py    # Utility: seed 60+ nutrition facts
│
└── frontend/
    └── src/
        ├── pages/
        │   ├── AskAI.jsx
        │   ├── Dashboard.jsx
        │   ├── Diet.jsx
        │   ├── Login.jsx
        │   ├── NutritionLog.jsx
        │   └── Profile.jsx
        ├── api.js                # All API calls with auth headers
        ├── App.css               # Global styles (dark theme)
        └── App.jsx               # Routes + sidebar layout
```

---

## Agent Architecture

```
User Request
     │
     ▼
FastAPI Backend  (JWT validated on every route)
     │
     ├──► Calorie Agent      → Groq LLaMA → macros for logged food
     ├──► Diet Agent         → Groq LLaMA → personalized meal plan
     ├──► Ask AI Agent  ─────────────────────────────────────────┐
     │         │                                                  │
     │         ▼                                                  │
     │    RAG Agent                                               │
     │    (Sentence Transformers + cosine similarity)             │
     │    searches knowledge_base in Astra DB                     │
     │    returns top 4 relevant nutrition facts  ────────────────┘
     │                                            Groq LLaMA → answer
     │
     └──► Router Agent  (implemented — future: unified /chat endpoint)

Astra DB Collections:
  users · user_profiles · nutrition_logs · knowledge_base
```

---

## AI Agents — What Each One Does

### Calorie Agent
Takes a natural language food description like `"4 scrambled eggs"`, extracts the food and quantity, and computes total macros for the entire amount. If quantity is missing (e.g. just `"rice"`), it asks the user to clarify before logging.

### Diet Agent
Reads the user's profile (age, gender, height, weight, activity level, goals) and their last 15 food logs. Calculates BMR using the Mifflin-St Jeor formula, applies activity multiplier to get TDEE, adjusts for goal (fat loss = −450 kcal, muscle gain = +350 kcal), and generates a full-day meal plan. If the user logs Indian food, the plan contains Indian meals.

**Formula used:**
```
BMR (male)   = 10×weight + 6.25×height − 5×age + 5
BMR (female) = 10×weight + 6.25×height − 5×age − 161
TDEE = BMR × activity_factor
```

### Ask AI Agent
Combines user profile + last 10 food logs + RAG-retrieved nutrition facts into a single context, then queries Groq LLaMA with a personalized coaching prompt. Answers are specific to the user — not generic advice.

### RAG Agent
Uses `sentence-transformers/all-MiniLM-L6-v2` to embed user queries and knowledge base documents. Searches using cosine similarity. Returns top 4 facts above a 0.3 similarity threshold. Knowledge base contains 60+ nutrition facts across protein, Indian foods, dietary restrictions, micronutrients, medical conditions, and common myths.

### Router Agent
Classifies user input into one of: `diet_recommendation`, `rag_query`, or `nutrition_log`. File is implemented — planned for a future unified `/chat` endpoint.

---

## Setup Instructions

### Prerequisites

- Python 3.10+
- Node.js 18+
- Astra DB account (free tier at astra.datastax.com)
- Groq API key (free tier at console.groq.com)

---

### 1. Clone the repository

```bash
git clone https://github.com/your-username/multi_nutrition_ai_agent.git
cd multi_nutrition_ai_agent
```

---

### 2. Create Astra DB collections

Go to `astra.datastax.com` → your database → Data Explorer → Create Collection.

Create these 4 collections (all as **regular / non-vector**):

```
users
user_profiles
nutrition_logs
knowledge_base
```

---

### 3. Backend setup

```bash
cd nutrition-ai-backend
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate

pip install fastapi uvicorn python-dotenv astrapy langchain langchain-groq \
            sentence-transformers numpy bcrypt PyJWT
```

Create a `.env` file in `nutrition-ai-backend/`:

```env
GROQ_API_KEY=your_groq_api_key_here
ASTRA_DB_APPLICATION_TOKEN=AstraCS:your_token_here
ASTRA_DB_API_ENDPOINT=https://your-db-id-region.apps.astra.datastax.com
JWT_SECRET=pick_any_long_random_string_here
```

---

### 4. Seed the knowledge base (run once)

```bash
python seed_knowledge_base.py
```

This adds 60+ nutrition facts to Astra DB so the RAG agent works.  
Verify it worked by checking `http://127.0.0.1:8000/health` — should show `"knowledge_base_docs": 63`.

---

### 5. Start the backend

```bash
uvicorn Main:app --reload
```

Backend runs at `http://127.0.0.1:8000`

---

### 6. Frontend setup

```bash
cd ../frontend
npm install
npm install react-router-dom
npm start
```

Frontend runs at `http://localhost:3000`

---

## Environment Variables

| Variable | Where to get it |
|---|---|
| `GROQ_API_KEY` | console.groq.com → API Keys → Create Key |
| `ASTRA_DB_APPLICATION_TOKEN` | astra.datastax.com → your database → Connect tab |
| `ASTRA_DB_API_ENDPOINT` | astra.datastax.com → your database → Connect tab |
| `JWT_SECRET` | Any long random string you choose |

All four services are on **free tiers** — no paid APIs required.

---

## API Endpoints

| Method | Route | Description |
|---|---|---|
| `POST` | `/auth/register` | Register new user |
| `POST` | `/auth/login` | Login and receive JWT token |
| `GET` | `/profile/{user_id}` | Fetch user profile |
| `POST` | `/profile/save` | Save or update profile |
| `POST` | `/nutrition/log` | Log food — AI estimates macros |
| `GET` | `/nutrition/log/{user_id}` | Fetch all logs for user |
| `DELETE` | `/nutrition/log/delete/{log_id}` | Delete a single log entry |
| `POST` | `/diet/recommend` | Generate personalized diet plan |
| `POST` | `/ask-ai` | Ask the AI coach a question |
| `GET` | `/health` | Health check + knowledge base doc count |

All routes except `/auth/register`, `/auth/login`, and `/health` require:
```
Authorization: Bearer <token>
```

---

## Password Requirements

Enforced on the frontend with a live strength meter:

- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (`!@#$%^&*`)

---

## Utility Scripts

**Reset all Astra DB collections (wipe all data):**
```bash
python reset_db.py
```

**Re-seed the knowledge base:**
```bash
python reset_db.py        # clears existing
python seed_knowledge_base.py   # re-adds all facts
```

---

## Features

- [x] JWT authentication with bcrypt password hashing
- [x] Per-user isolated profiles in Astra DB
- [x] AI calorie estimation from natural language (quantity-aware)
- [x] Quantity clarification — asks user if portion size is missing
- [x] Full macro breakdown: calories, protein, carbs, fat, fiber
- [x] Personalized diet plan using BMR + TDEE + food logs
- [x] RAG-grounded AI coach (Sentence Transformers + cosine similarity)
- [x] 60+ nutrition facts knowledge base
- [x] Delete individual log entries with inline confirmation
- [x] Food images on diet plan cards
- [x] Daily macro summary dashboard
- [x] Logging streak tracker
- [x] Dietary restriction enforcement (vegetarian, vegan, lactose-free, gluten-free)

---

## Team

| Name | Roll Number |
|---|---|
| A. Sai Bhuvaneshwari | 22BD1A0561 |
| Cherukuri Meghana | 22BD1A056E |
| Dandu Chandra Shikara | 22BD1A056G |
| Golusula Neethu Chandra | 22BD1A056Q |
| Surabhi Meghana | 22BD1A057W |

Department of Computer Science and Engineering  
Keshav Memorial Institute of Technology, Hyderabad

---

## Acknowledgments

We thank our project mentor, coordinator, Academic Director, and the Department of Computer Science and Engineering at KMIT for their guidance and support throughout this project.
