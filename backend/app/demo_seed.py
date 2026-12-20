"""Seed isolated, clearly labelled demo accounts in the Vercel ephemeral demo database."""
from datetime import datetime, timedelta
import json

from . import models
from .auth import hash_password
from .config import KB_DIR
from .database import SessionLocal

DEMO_USERS = [
    ("youth@demo.lifecare", "Sample Youth User", "en", "youth", {}),
    ("elder@demo.lifecare", "Sample Elder User", "ne", "elder",
     {"font_scale": 1.25, "large_buttons": True, "voice_enabled": True}),
    ("care@demo.lifecare", "Sample ConditionCare User", "en", "condition",
     {"caregiver_name": "Sample Caregiver", "caregiver_phone": "98XXXXXXX", "caregiver_consent": True}),
    ("general@demo.lifecare", "Sample GeneralCare User", "en", "general", {}),
]


def seed_demo_accounts():
    db = SessionLocal()
    try:
        for email, name, language, module, extras in DEMO_USERS:
            user = db.query(models.User).filter(models.User.email == email).first()
            if user:
                continue
            user = models.User(
                email=email,
                password_hash=hash_password("demo1234"),
                full_name=name,
            )
            db.add(user)
            db.flush()
            db.add(models.Profile(user_id=user.id, language=language, module=module, **extras))
            now = datetime.utcnow()
            db.add(models.Reminder(
                user_id=user.id,
                title="Sample health check-in",
                rtype="appointment",
                due_at=now + timedelta(days=7),
                notes="Demo reminder only — not a real appointment.",
            ))
            if module == "condition":
                with open(KB_DIR / "samples.json", encoding="utf-8") as handle:
                    sample = json.load(handle)["samples"][0]
                db.add(models.Document(
                    user_id=user.id,
                    filename=sample["filename"],
                    doc_type=sample["doc_type"],
                    extracted_text=sample["text"],
                    extraction_mode="sample",
                    size_bytes=len(sample["text"]),
                ))
        db.commit()
    finally:
        db.close()
