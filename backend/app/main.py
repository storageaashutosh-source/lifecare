"""LIFECARE – Bridging the Healthcare Information Gap. FastAPI application entry."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import Base, engine
from .routers import assistant, auth, content, dashboard, documents, profile, reminders, rewards

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="LIFECARE API",
    description=(
        "AI-assisted healthcare information and literacy platform for Nepal. "
        "Educational information only — never diagnoses or prescribes."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(assistant.router)
app.include_router(documents.router)
app.include_router(reminders.router)
app.include_router(content.router)
app.include_router(dashboard.router)\napp.include_router(rewards.router)


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "tagline": settings.TAGLINE,
        "demo_mode": settings.demo_mode,
        "notice": (
            "DEMO MODE: the AI assistant runs on the built-in RAG knowledge engine "
            "over verified sources (WHO, MoHP Nepal). No external LLM key configured."
            if settings.demo_mode
            else "LLM-assisted mode active; answers are still grounded in the verified knowledge base."
        ),
    }
