# 🥗 Multi-Nutrition Agent AI

An AI-powered nutrition assistant that provides personalized diet, health, and nutrition guidance using multiple intelligent agents based on user profile data.

## 🚀 Project Overview

The Multi-Nutrition Agent AI system collects user health information (like age, gender, height, weight, activity level, etc.) and uses multiple AI agents to generate accurate, personalized nutrition insights.

Each agent focuses on a specific task such as:

Nutrition advice

Diet planning

Health analysis

General food recommendations

## 🧠 Key Features

### 👤 User Profile Management

- Name, age, gender

- Height, weight

- Activity level

### 🤖 Multiple AI Agents

- Nutrition recommendation agent

- Health analysis agent

- Diet suggestion agent

- General Q&A agent

### 💬 Ask AI Interface

- Users can ask nutrition-related questions

Example: “Is paneer good for fat loss?”

## 📊 Personalized Responses

AI answers are generated based on user profile + question

## 🏗️ Tech Stack
### Frontend

- React.js

- HTML, CSS

- JavaScript

### Backend

- Python (FastAPI)

- LangChain / Agent-based AI logic

- REST APIs

### AI & Tools

- LLM-based agents

- Prompt chaining

- Profile-aware response generation
```

📂 Project Structure
multi-nutrition-agent-ai/
│
├── frontend/
│   ├── src/
│   │   ├── Profile.js
│   │   ├── AskAI.js
│   │   └── styles/
│
├── backend/
│   ├── main.py
│   ├── agents/
│   │   ├── nutrition_agent.py
│   │   ├── diet_agent.py
│   │   └── health_agent.py
│
├── README.md

⚙️ How It Works

User fills in profile details

Profile data is stored and sent to backend

User asks a nutrition question

Relevant AI agent(s) are selected

AI generates a personalized response

Answer is displayed in the UI

▶️ How to Run 
Frontend
npm install
npm start

Backend
pip install -r requirements.txt
uvicorn main:app --reload
```

## 🎯 Use Cases

- Personalized diet planning

- Nutrition guidance for fitness goals

- Healthy food suggestions

- Daily nutrition Q&A

- AI-powered health awareness

## 📌 Future Enhancements

- Meal plan generation

- Calorie tracking

- User authentication

- Database integration

- Mobile-friendly UI

## Multi-Agent AI | Full-Stack | Nutrition Intelligence
