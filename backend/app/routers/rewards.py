"""Server-authoritative, one-time learning rewards."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from .. import auth, models
from ..database import get_db

router = APIRouter(prefix="/api/rewards", tags=["rewards"])

POINTS = {
    "prevention": 10,
    "nutrition": 10,
    "wellbeing": 10,
    "symptoms": 10,
    "checkups": 10,
    "firstaid": 10,
}


@router.get("")
def get_rewards(user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    balance = db.query(func.coalesce(func.sum(models.RewardEvent.points), 0)).filter(
        models.RewardEvent.user_id == user.id
    ).scalar()
    completed = [
        row.action_key for row in db.query(models.RewardEvent.action_key).filter(
            models.RewardEvent.user_id == user.id
        ).all()
    ]
    return {"balance": int(balance or 0), "completed": completed}


@router.post("/{action_key}")
def earn_reward(action_key: str, user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    points = POINTS.get(action_key)
    if points is None:
        raise HTTPException(status_code=404, detail="Unknown learning activity")
    existing = db.query(models.RewardEvent).filter(
        models.RewardEvent.user_id == user.id,
        models.RewardEvent.action_key == action_key,
    ).first()
    if not existing:
        db.add(models.RewardEvent(user_id=user.id, action_key=action_key, points=points))
        try:
            db.commit()
        except Exception:
            db.rollback()
            existing = db.query(models.RewardEvent).filter(
                models.RewardEvent.user_id == user.id,
                models.RewardEvent.action_key == action_key,
            ).first()
            if not existing:
                raise
    balance = db.query(func.coalesce(func.sum(models.RewardEvent.points), 0)).filter(
        models.RewardEvent.user_id == user.id
    ).scalar()
    return {"balance": int(balance or 0), "awarded": points if not existing else 0, "completed": action_key}
