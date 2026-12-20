"""LIFECARE configuration. Environment-overridable, demo-safe defaults."""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent          # .../backend
APP_DIR = BASE_DIR / "app"
KB_DIR = APP_DIR / "services" / "kb"


class Settings:
    APP_NAME = "LIFECARE"
    TAGLINE = "Bridging the Healthcare Information Gap"

    DATABASE_URL = os.getenv(
        "LIFECARE_DATABASE_URL", f"sqlite:///{BASE_DIR / 'lifecare.db'}"
    )
    SECRET_KEY = os.getenv(
        "LIFECARE_SECRET_KEY", "lifecare-demo-secret-key-change-in-production"
    )
    TOKEN_TTL_HOURS = 24 * 7

    # Optional LLM integration. When absent the platform runs in clearly
    # labelled DEMO MODE on the built-in RAG knowledge engine.
    LLM_API_KEY = os.getenv("LIFECARE_LLM_API_KEY", "")
    LLM_BASE_URL = os.getenv("LIFECARE_LLM_BASE_URL", "https://api.openai.com/v1")
    LLM_MODEL = os.getenv("LIFECARE_LLM_MODEL", "gpt-4o-mini")

    MAX_UPLOAD_BYTES = 10 * 1024 * 1024

    @property
    def demo_mode(self) -> bool:
        return not bool(self.LLM_API_KEY)


settings = Settings()
