"""Aashraya – Intelligent, Inclusive & Accessible Healthcare Support. FastAPI application entry."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import Base, engine
from .routers import assistant, auth, content, dashboard, documents, profile, reminders, report_access, rewards, voice

Base.metadata.create_all(bind=engine)
if settings.IS_VERCEL and settings.DEMO_MODE:
    from .demo_seed import seed_demo_accounts
    seed_demo_accounts()

app = FastAPI(
    title="Aashraya API",
    description=(
        "Intelligent, inclusive and accessible healthcare support for Nepal. "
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
app.include_router(voice.router)
app.include_router(documents.router)
app.include_router(reminders.router)
app.include_router(content.router)
app.include_router(dashboard.router)
app.include_router(rewards.router)
app.include_router(report_access.router)


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "tagline": settings.TAGLINE,
        "demo_mode": settings.demo_mode,
        "demo_accounts_enabled": bool(settings.IS_VERCEL and settings.DEMO_MODE),
        "notice": (
            "DEMO MODE: the AI assistant runs on the built-in RAG knowledge engine "
            "over verified sources (WHO, MoHP Nepal). Demo data may reset when serverless instances restart."
            if settings.IS_VERCEL and settings.DEMO_MODE
            else (
                "DEMO MODE: the AI assistant runs on the built-in RAG knowledge engine "
                "over verified sources (WHO, MoHP Nepal). No external LLM key configured."
                if settings.demo_mode
                else "LLM-assisted mode active; answers are still grounded in the verified knowledge base."
            )
        ),
    }
