"""AI health information assistant (RAG)."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..config import settings
from ..database import get_db
from ..services.rag import compose_answer
from ..services.triage import DISCLAIMER, assess

router = APIRouter(prefix="/api/assistant", tags=["assistant"])


@router.post("/ask", response_model=schemas.AskOut)
def ask(
    data: schemas.AskIn,
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    if not data.question.strip():
        return schemas.AskOut(
            answer="Please type a health question to get started.",
            language=data.language,
            disclaimer=DISCLAIMER["en"],
            demo_mode=settings.demo_mode,
        )

    level, message = assess(data.question)
    lang = "ne" if data.language == "ne" else "en"
    if level == "urgent":
        composed = {
            "answer": (
                "Please seek emergency medical help now. In Nepal, call 102 for an ambulance or go to the nearest emergency department. Do not wait for an online answer."
                if lang == "en"
                else "कृपया अहिले नै आपत्कालीन स्वास्थ्य सहायता लिनुहोस्। नेपालमा एम्बुलेन्सका लागि १०२ मा कल गर्नुहोस् वा नजिकको आपत्कालीन विभागमा जानुहोस्। अनलाइन उत्तर पर्खेर नबस्नुहोस्।"
            ),
            "sources": [],
            "related": [],
        }
    else:
        composed = compose_answer(data.question, data.language, data.module)

    # Privacy: youth-mode anonymous questions are NOT stored on the profile.
    if not data.anonymous:
        db.add(models.ChatMessage(
            user_id=user.id, module=data.module, role="user", content=data.question,
            language=data.language, triage=level,
        ))
        db.add(models.ChatMessage(
            user_id=user.id, module=data.module, role="assistant", content=composed["answer"],
            language=data.language, sources=composed["sources"], triage=level,
        ))
        db.commit()

    return schemas.AskOut(
        answer=composed["answer"],
        language=data.language,
        sources=composed["sources"],
        triage=level,
        triage_message=message.get(lang, "") if message else "",
        disclaimer=DISCLAIMER[lang],
        demo_mode=settings.demo_mode,
        related=composed["related"],
    )


@router.get("/history")
def history(
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
    limit: int = 20,
):
    msgs = (
        db.query(models.ChatMessage)
        .filter(models.ChatMessage.user_id == user.id)
        .order_by(models.ChatMessage.created_at.desc())
        .limit(min(limit, 50))
        .all()
    )
    return [
        {
            "id": m.id,
            "role": m.role,
            "content": m.content,
            "module": m.module,
            "language": m.language,
            "triage": m.triage,
            "sources": m.sources or [],
            "created_at": m.created_at.isoformat(),
        }
        for m in reversed(msgs)
    ]
