"""Seed clearly-labelled demo accounts and sample data for the hackathon demo."""
from datetime import datetime, timedelta

from app import models
from app.auth import hash_password
from app.database import Base, SessionLocal, engine

Base.metadata.create_all(bind=engine)
db = SessionLocal()

DEMO_USERS = [
    {
        "email": "youth@demo.lifecare", "password": "demo1234", "full_name": "Sample Youth User",
        "profile": {"language": "en", "module": "youth"},
    },
    {
        "email": "elder@demo.lifecare", "password": "demo1234", "full_name": "Sample Elder User",
        "profile": {"language": "ne", "module": "elder", "font_scale": 1.25, "large_buttons": True, "voice_enabled": True},
    },
    {
        "email": "care@demo.lifecare", "password": "demo1234", "full_name": "Sample ConditionCare User",
        "profile": {"language": "en", "module": "condition", "caregiver_name": "Sample Caregiver", "caregiver_phone": "98XXXXXXX", "caregiver_consent": True},
    },
]

for spec in DEMO_USERS:
    if db.query(models.User).filter(models.User.email == spec["email"]).first():
        continue
    user = models.User(email=spec["email"], password_hash=hash_password(spec["password"]), full_name=spec["full_name"])
    db.add(user)
    db.commit()
    db.refresh(user)
    db.add(models.Profile(user_id=user.id, **spec["profile"]))
    db.commit()

    # sample reminders
    now = datetime.utcnow()
    samples = [
        ("Follow-up visit with Dr. [SAMPLE]", "followup", now + timedelta(days=7), "Bring all previous reports and the medicine box."),
        ("Medicine: Metformin 500 mg – after dinner", "medication", now + timedelta(hours=8), "Doctor-approved schedule (SAMPLE data)."),
        ("Blood pressure check-up", "appointment", now + timedelta(days=14), "Home BP log to be shown at visit."),
    ]
    for title, rtype, due, notes in samples:
        db.add(models.Reminder(user_id=user.id, title=title, rtype=rtype, due_at=due, notes=notes))
    db.commit()

# load sample documents for the condition-care demo account
import json
from app.config import KB_DIR

care_user = db.query(models.User).filter(models.User.email == "care@demo.lifecare").first()
if care_user and not db.query(models.Document).filter(models.Document.user_id == care_user.id).first():
    with open(KB_DIR / "samples.json", encoding="utf-8") as f:
        for s in json.load(f)["samples"]:
            db.add(models.Document(
                user_id=care_user.id, filename=s["filename"], doc_type=s["doc_type"],
                extracted_text=s["text"], extraction_mode="sample", size_bytes=len(s["text"]),
            ))
    db.commit()

db.close()
print("Seed complete: 3 demo accounts (youth/elder/care @demo.lifecare, password demo1234) + sample reminders & documents.")
