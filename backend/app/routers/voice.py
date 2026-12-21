"""Hugging Face speech services for Aashraya's voice assistant."""
import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel, Field

from .. import auth, models
from ..config import settings

router = APIRouter(prefix="/api/voice", tags=["voice"])
MAX_AUDIO_BYTES = 10 * 1024 * 1024
ALLOWED_AUDIO_TYPES = {
    "audio/webm", "audio/ogg", "audio/wav", "audio/x-wav",
    "audio/mpeg", "audio/mp4", "audio/aac", "audio/flac",
    "audio/webm;codecs=opus",
}


@router.post("/transcribe")
async def transcribe(
    audio: UploadFile = File(...),
    language: str = Form("en"),
    user: models.User = Depends(auth.get_current_user),
):
    if not settings.LLM_API_KEY:
        raise HTTPException(status_code=503, detail="Voice services require an HF_TOKEN with Inference Providers permission.")
    content_type = (audio.content_type or "").lower()
    if content_type not in ALLOWED_AUDIO_TYPES:
        raise HTTPException(status_code=415, detail="Please record or upload WebM, WAV, MP3, MP4, OGG or FLAC audio.")
    raw = await audio.read(MAX_AUDIO_BYTES + 1)
    if not raw:
        raise HTTPException(status_code=400, detail="The audio recording is empty.")
    if len(raw) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=413, detail="Audio must be 10 MB or smaller.")
    filename = audio.filename or "recording.webm"
    base = settings.LLM_BASE_URL.rstrip("/")
    url = base.replace("/v1", "") + "/v1/audio/transcriptions" if base.endswith("/v1") else base + "/audio/transcriptions"
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=10.0)) as client:
            result = await client.post(
                url,
                headers={"Authorization": f"Bearer {settings.LLM_API_KEY}"},
                data={"model": settings.HF_ASR_MODEL},
                files={"file": (filename, raw, content_type.split(";")[0])},
            )
            result.raise_for_status()
            payload = result.json()
            transcript = payload.get("text", "").strip()
            if not transcript:
                raise HTTPException(status_code=422, detail="No speech could be recognized. Please try again.")
            return {"text": transcript, "language": language if language in {"en", "ne"} else "en"}
    except HTTPException:
        raise
    except (httpx.HTTPError, ValueError, TypeError):
        raise HTTPException(status_code=502, detail="Speech recognition is temporarily unavailable. Please try again or type your question.")


class SpeakIn(BaseModel):
    text: str = Field(min_length=1, max_length=1800)
    language: str = "en"


@router.post("/speak")
async def speak(data: SpeakIn, user: models.User = Depends(auth.get_current_user)):
    if data.language != "en":
        raise HTTPException(status_code=422, detail="Hugging Face voice playback is currently enabled for English. Nepali playback uses your device's available speech voice.")
    if not settings.LLM_API_KEY:
        raise HTTPException(status_code=503, detail="Voice services require an HF_TOKEN with Inference Providers permission.")
    base = settings.LLM_BASE_URL.rstrip("/")
    url = base.replace("/v1", "") + "/v1/audio/speech" if base.endswith("/v1") else base + "/audio/speech"
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=10.0)) as client:
            result = await client.post(
                url,
                headers={"Authorization": f"Bearer {settings.LLM_API_KEY}", "Content-Type": "application/json"},
                json={"model": settings.HF_TTS_MODEL, "voice": settings.HF_TTS_VOICE, "input": data.text},
            )
            result.raise_for_status()
            return Response(
                content=result.content,
                media_type=result.headers.get("content-type", "audio/mpeg"),
                headers={"Cache-Control": "no-store"},
            )
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="Text-to-speech is temporarily unavailable. Please try again.")
