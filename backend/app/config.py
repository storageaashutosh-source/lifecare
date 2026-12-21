"""LIFECARE configuration with safe local defaults and an isolated hosted demo mode."""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
APP_DIR = BASE_DIR / "app"
KB_DIR = APP_DIR / "services" / "kb"


class Settings:
    APP_NAME = "Aashraya"
    TAGLINE = "Intelligent, Inclusive & Accessible Healthcare Support"
    IS_VERCEL = bool(os.getenv("VERCEL"))
    DEMO_MODE = os.getenv("LIFECARE_DEMO_MODE", "").lower() == "true"
    if IS_VERCEL and DEMO_MODE:
        DATABASE_URL = os.getenv("LIFECARE_DATABASE_URL", "sqlite:////tmp/lifecare-demo.db")
    else:
        DATABASE_URL = os.getenv("LIFECARE_DATABASE_URL", f"sqlite:///{BASE_DIR / 'lifecare.db'}")
    SECRET_KEY = os.getenv("LIFECARE_SECRET_KEY", "")
    TOKEN_TTL_HOURS = 24 * 7
    LLM_API_KEY = os.getenv("HF_TOKEN") or os.getenv("LIFECARE_LLM_API_KEY", "")
    LLM_BASE_URL = os.getenv("LIFECARE_LLM_BASE_URL", "https://router.huggingface.co/v1")
    LLM_MODEL = os.getenv("LIFECARE_LLM_MODEL", "deepseek-ai/DeepSeek-V4.1-Flash:cheapest")
    HF_ASR_MODEL = os.getenv("HF_ASR_MODEL", "openai/whisper-large-v3")
    HF_TTS_MODEL = os.getenv("HF_TTS_MODEL", "hexgrad/Kokoro-82M")
    HF_TTS_VOICE = os.getenv("HF_TTS_VOICE", "af_heart")
    MAX_UPLOAD_BYTES = 10 * 1024 * 1024

    def __init__(self):
        if self.IS_VERCEL and not self.DEMO_MODE and not self.DATABASE_URL.startswith(("postgresql://", "postgresql+")):
            raise RuntimeError("Set LIFECARE_DATABASE_URL to hosted PostgreSQL in Vercel.")
        if self.IS_VERCEL and len(self.SECRET_KEY) < 32:
            raise RuntimeError("Set LIFECARE_SECRET_KEY to a random secret of at least 32 characters in Vercel.")
        if not self.SECRET_KEY:
            self.SECRET_KEY = "lifecare-local-development-secret-change-before-deploy"

    @property
    def demo_mode(self):
        return not bool(self.LLM_API_KEY)


settings = Settings()
