"""Dashboard summary data."""
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import auth, models
from ..database import get_db

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

WELCOME = {
    "en": {
        "youth": "Welcome back! Explore trusted health topics, ask anonymous questions, and bust myths — all private and age-appropriate.",
        "elder": "Welcome back! Ask questions with your voice, understand your reports in simple words, and keep your reminders in one place.",
        "condition": "Welcome back! Keep your records organized, understand your reports, and prepare better questions for your next visit.",
        "general": "Welcome back! Build everyday healthy habits, learn with trusted information, and earn points as you explore.",
    },
    "ne": {
        "youth": "पुनः स्वागत छ! विश्वासिलो स्वास्थ्य विषयहरू हेर्नुहोस्, गोप्य प्रश्न सोध्नुहोस्, र भ्रम तोड्नुहोस् — सबै निजी र उमेरअनुकूल।",
        "elder": "पुनः स्वागत छ! आवाजमा प्रश्न सोध्नुहोस्, रिपोर्ट सरल शब्दमा बुझ्नुहोस्, र रिमाइन्डर एकै ठाउँमा राख्नुहोस्।",
        "condition": "पुनः स्वागत छ! अभिलेख व्यवस्थित राख्नुहोस्, रिपोर्ट बुझ्नुहोस्, र अर्को भेटका लागि राम्रो प्रश्न तयार गर्नुहोस्।",
        "general": "पुनः स्वागत छ! दैनिक स्वस्थ बानी बनाउनुहोस्, भरपर्दो जानकारी सिक्नुहोस् र विषयहरू हेर्दै अंक कमाउनुहोस्।",
    },
}


@router.get("/summary")
def summary(user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    prof = db.query(models.Profile).filter(models.Profile.user_id == user.id).first()
    module = prof.module if prof else "youth"
    lang = (prof.language if prof else "en") or "en"

    upcoming = (
        db.query(models.Reminder)
        .filter(models.Reminder.user_id == user.id, models.Reminder.done.is_(False))
        .order_by(models.Reminder.due_at.asc())
        .limit(5)
        .all()
    )
    docs = (
        db.query(models.Document)
        .filter(models.Document.user_id == user.id)
        .order_by(models.Document.created_at.desc())
        .limit(3)
        .all()
    )
    total_docs = db.query(models.Document).filter(models.Document.user_id == user.id).count()

    now = datetime.utcnow()
    return {
        "welcome": WELCOME[lang if lang in WELCOME else "en"][module],
        "module": module,
        "language": lang,
        "upcoming_reminders": [
            {"id": r.id, "title": r.title, "rtype": r.rtype, "due_at": r.due_at.isoformat(), "notes": r.notes}
            for r in upcoming
        ],
        "recent_documents": [
            {"id": d.id, "filename": d.filename, "doc_type": d.doc_type, "created_at": d.created_at.isoformat()}
            for d in docs
        ],
        "stats": {
            "documents": total_docs,
            "reminders_open": len(upcoming),
            "days_to_next_visit": max(
                (r.due_at - now).days for r in upcoming
            ) if upcoming else None,
        },
    }
