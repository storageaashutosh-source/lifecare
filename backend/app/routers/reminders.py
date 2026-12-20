"""Appointment, medication and follow-up reminders."""
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/reminders", tags=["reminders"])


@router.get("", response_model=list[schemas.ReminderOut])
def list_reminders(user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(models.Reminder)
        .filter(models.Reminder.user_id == user.id)
        .order_by(models.Reminder.due_at.asc())
        .all()
    )


@router.post("", response_model=schemas.ReminderOut)
def create_reminder(
    data: schemas.ReminderIn,
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    reminder = models.Reminder(
        user_id=user.id,
        title=data.title.strip(),
        rtype=data.rtype,
        due_at=data.due_at or (datetime.utcnow() + timedelta(days=1)),
        notes=data.notes,
    )
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder


@router.patch("/{reminder_id}", response_model=schemas.ReminderOut)
def update_reminder(
    reminder_id: int,
    data: schemas.ReminderIn,
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    r = db.query(models.Reminder).filter(models.Reminder.id == reminder_id, models.Reminder.user_id == user.id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Reminder not found")
    r.title, r.rtype, r.notes = data.title, data.rtype, data.notes
    if data.due_at:
        r.due_at = data.due_at
    db.commit()
    db.refresh(r)
    return r


@router.post("/{reminder_id}/toggle", response_model=schemas.ReminderOut)
def toggle_reminder(
    reminder_id: int,
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    r = db.query(models.Reminder).filter(models.Reminder.id == reminder_id, models.Reminder.user_id == user.id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Reminder not found")
    r.done = not r.done
    db.commit()
    db.refresh(r)
    return r


@router.delete("/{reminder_id}")
def delete_reminder(
    reminder_id: int,
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    r = db.query(models.Reminder).filter(models.Reminder.id == reminder_id, models.Reminder.user_id == user.id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Reminder not found")
    db.delete(r)
    db.commit()
    return {"deleted": True}
