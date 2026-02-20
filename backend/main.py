import os
import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, Text
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

# ===============================
# Load Environment Variables
# ===============================
load_dotenv()
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

if not OPENROUTER_API_KEY:
    raise ValueError("OPENROUTER_API_KEY not found in .env file")

# ===============================
# FastAPI App Setup
# ===============================
app = FastAPI(title="Shashank AI Portfolio Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change to frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===============================
# Database Setup (SQLite)
# ===============================
DATABASE_URL = "sqlite:///chat.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()


class ChatHistory(Base):
    __tablename__ = "chat_history"

    id = Column(Integer, primary_key=True, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)


Base.metadata.create_all(bind=engine)


# ===============================
# Request Model
# ===============================
class ChatRequest(BaseModel):
    message: str


# ===============================
# Resume Context (AI Knowledge Base)
# ===============================
RESUME_CONTEXT = """
You are an AI assistant for Shashank Soni.

Skills:
- Languages: Java, Python, JavaScript
- Frontend: React, Next.js, Three.js, Tailwind CSS
- Backend: Node.js, Express
- Databases: MongoDB, MySQL, Supabase
- Tools: Git, GitHub, Ubuntu
- Strong in Data Structures and Algorithms

Projects:
1. CapitalFlow – AI-powered personal finance platform using Next.js, Supabase, Gemini AI.
2. 3D Interactive Portfolio Website using React, Three.js, GSAP.
3. AI-Enhanced Social Platform built with MERN stack and OpenAI API.

Answer professionally and only based on this information.
"""


# ===============================
# Health Check Route
# ===============================
@app.get("/")
def root():
    return {"status": "Backend running successfully 🚀"}


# ===============================
# Chat Endpoint
# ===============================
@app.post("/chat")
def chat(request: ChatRequest):
    db = SessionLocal()

    try:
        # Fetch last 5 chats for memory
        previous_chats = (
            db.query(ChatHistory)
            .order_by(ChatHistory.id.desc())
            .limit(5)
            .all()
        )

        messages = [{"role": "system", "content": RESUME_CONTEXT}]

        # Add previous conversation
        for chat in reversed(previous_chats):
            messages.append({"role": "user", "content": chat.question})
            messages.append({"role": "assistant", "content": chat.answer})

        # Add current question
        messages.append({"role": "user", "content": request.message})

        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": "mistralai/mistral-7b-instruct",
                "messages": messages
            }
        )

        data = response.json()
        ai_response = data["choices"][0]["message"]["content"]

        db.add(ChatHistory(
            question=request.message,
            answer=ai_response
        ))
        db.commit()

        return {"response": ai_response}

    finally:
        db.close()


# ===============================
# Chat History Endpoint
# ===============================
@app.get("/history")
def get_history():
    db = SessionLocal()

    try:
        chats = (
            db.query(ChatHistory)
            .order_by(ChatHistory.id.desc())
            .limit(20)
            .all()
        )

        return [
            {
                "question": chat.question,
                "answer": chat.answer
            }
            for chat in reversed(chats)
        ]

    finally:
        db.close()