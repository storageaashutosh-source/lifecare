"""Dependency-free auth: PBKDF2 password hashing + HMAC-signed tokens."""
import base64
import hashlib
import hmac
import json
import time
from typing import Optional

from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session

from .config import settings
from .database import get_db
from . import models

PBKDF2_ITERATIONS = 120_000


def hash_password(password: str) -> str:
    salt = settings.SECRET_KEY.encode()[:16]
    dk = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, PBKDF2_ITERATIONS)
    return f"pbkdf2${PBKDF2_ITERATIONS}${dk.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        _, iters, digest = stored.split("$")
        dk = hashlib.pbkdf2_hmac("sha256", password.encode(), settings.SECRET_KEY.encode()[:16], int(iters))
        return hmac.compare_digest(dk.hex(), digest)
    except Exception:
        return False


def _b64e(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def _b64d(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def create_token(user_id: int) -> str:
    payload = {"uid": user_id, "exp": time.time() + settings.TOKEN_TTL_HOURS * 3600}
    body = _b64e(json.dumps(payload).encode())
    sig = _b64e(hmac.new(settings.SECRET_KEY.encode(), body.encode(), hashlib.sha256).digest())
    return f"{body}.{sig}"


def decode_token(token: str) -> Optional[int]:
    try:
        body, sig = token.split(".")
        expect = _b64e(hmac.new(settings.SECRET_KEY.encode(), body.encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(sig, expect):
            return None
        payload = json.loads(_b64d(body))
        if payload.get("exp", 0) < time.time():
            return None
        return int(payload["uid"])
    except Exception:
        return None


def get_current_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
) -> models.User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    uid = decode_token(authorization.split(" ", 1)[1].strip())
    if uid is None:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    user = db.query(models.User).filter(models.User.id == uid).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user
