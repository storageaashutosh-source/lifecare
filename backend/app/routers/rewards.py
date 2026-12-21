"""Server-authoritative, one-time learning rewards and achievement levels."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from .. import auth, models
from ..database import get_db

router = APIRouter(prefix="/api/rewards", tags=["rewards"])

# Points reward learning completion only; never medication adherence or clinical outcomes.
POINTS = {
    "prevention": 10,
    "nutrition": 10,
    "wellbeing": 10,
    "symptoms": 10,
    "checkups": 10,
    "firstaid": 10,
}

LEVELS = [
    {"name": "Newcomer", "minimum": 0},
    {"name": "Health Explorer", "minimum": 20},
    {"name": "Wellness Learner", "minimum": 40},
    {"name": "Knowledge Champion", "minimum": 60},
]

BADGES = [
    {"id": "first-step", "name": "First Step", "description": "Complete your first learning topic.", "minimum": 10},
    {"id": "curious-mind", "name": "Curious Mind", "description": "Complete two learning topics.", "minimum": 20},
    {"id": "wellness-learner", "name": "Wellness Learner", "description": "Complete four learning topics.", "minimum": 40},
    {"id": "knowledge-champion", "name": "Knowledge Champion", "description": "Complete all six learning topics.", "minimum": 60},
]


def _summary(user_id: int, db: Session) -> dict:
    events = (
        db.query(models.RewardEvent)
        .filter(models.RewardEvent.user_id == user_id)
        .order_by(models.RewardEvent.created_at.desc())
        .all()
    )
    balance = sum(event.points for event in events)
    completed = [event.action_key for event in events]
    level = max((item for item in LEVELS if balance >= item["minimum"]), key=lambda item: item["minimum"])
    next_level = next((item for item in LEVELS if item["minimum"] > balance), None)
    badges = [badge for badge in BADGES if balance >= badge["minimum"]]
    return {
        "balance": balance,
        "completed": completed,
        "level": level,
        "next_level": next_level,
        "badges": badges,
        "history": [
            {
                "action_key": event.action_key,
                "points": event.points,
                "created_at": event.created_at.isoformat() if event.created_at else None,
            }
            for event in events
        ],
    }


@router.get("")
def get_rewards(user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    return _summary(user.id, db)


@router.post("/{action_key}")
def earn_reward(action_key: str, user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    points = POINTS.get(action_key)
    if points is None:
        raise HTTPException(status_code=404, detail="Unknown learning activity")

    existing = db.query(models.RewardEvent).filter(
        models.RewardEvent.user_id == user.id,
        models.RewardEvent.action_key == action_key,
    ).first()
    awarded = 0
    if not existing:
        db.add(models.RewardEvent(user_id=user.id, action_key=action_key, points=points))
        try:
            db.commit()
            awarded = points
        except Exception:
            # The unique constraint makes simultaneous duplicate claims safe.
            db.rollback()
            existing = db.query(models.RewardEvent).filter(
                models.RewardEvent.user_id == user.id,
                models.RewardEvent.action_key == action_key,
            ).first()
            if not existing:
                raise

    result = _summary(user.id, db)
    result["awarded"] = awarded
    result["completed_action"] = action_key
    return result
