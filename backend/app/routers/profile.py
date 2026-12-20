"""Profile & preferences: language, module, accessibility, caregiver consent."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/profile", tags=["profile"])


@router.get("", response_model=schemas.ProfileOut)
def get_profile(user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    prof = db.query(models.Profile).filter(models.Profile.user_id == user.id).first()
    if not prof:
        prof = models.Profile(user_id=user.id)
        db.add(prof)
        db.commit()
        db.refresh(prof)
    return prof


@router.put("", response_model=schemas.ProfileOut)
def update_profile(
    data: schemas.ProfileIn,
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    prof = db.query(models.Profile).filter(models.Profile.user_id == user.id).first()
    if not prof:
        prof = models.Profile(user_id=user.id)
        db.add(prof)
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(prof, field, value)
    db.commit()
    db.refresh(prof)
    return prof
