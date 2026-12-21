"""Patient-controlled, short-lived one-time QR access to the health report."""
import base64
import hashlib
import io
import secrets
from datetime import datetime, timedelta

import qrcode
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import update
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/report-access", tags=["report access"])
GRANT_TTL_MINUTES = 5


def _iso(value):
    return value.isoformat() if value else None


@router.post("/create", response_model=schemas.ReportAccessCreateOut)
def create_report_access(
    data: schemas.ReportAccessCreateIn,
    request: Request,
    response: Response,
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    if data.consent is not True:
        raise HTTPException(status_code=400, detail="Explicit consent is required before sharing your health report.")

    token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    expires_at = datetime.utcnow() + timedelta(minutes=GRANT_TTL_MINUTES)
    db.add(models.ReportAccessGrant(user_id=user.id, token_hash=token_hash, expires_at=expires_at))
    db.commit()

    # URL fragments are not sent to web servers, access logs, or referrer headers.
    access_url = f"{str(request.base_url).rstrip('/')}/report-access#{token}"
    qr = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=8, border=3)
    qr.add_data(access_url)
    qr.make(fit=True)
    image = qr.make_image(fill_color="black", back_color="white")
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    qr_data_url = "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")

    response.headers["Cache-Control"] = "no-store, private"
    return schemas.ReportAccessCreateOut(qr_data_url=qr_data_url, access_url=access_url, expires_at=expires_at)


@router.post("/revoke")
def revoke_report_access(
    data: schemas.ReportAccessRedeemIn,
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    """Immediately invalidate an unused share code from the patient's account."""
    token = data.token.strip()
    if len(token) < 32 or len(token) > 128:
        raise HTTPException(status_code=404, detail="Share code not found or already inactive.")
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    now = datetime.utcnow()
    result = db.execute(
        update(models.ReportAccessGrant)
        .where(
            models.ReportAccessGrant.user_id == user.id,
            models.ReportAccessGrant.token_hash == token_hash,
            models.ReportAccessGrant.consumed_at.is_(None),
        )
        .values(consumed_at=now)
    )
    db.commit()
    if result.rowcount != 1:
        raise HTTPException(status_code=404, detail="Share code not found or already inactive.")
    return {"revoked": True}


@router.post("/redeem")
def redeem_report_access(
    data: schemas.ReportAccessRedeemIn,
    response: Response,
    db: Session = Depends(get_db),
):
    token = data.token.strip()
    if len(token) < 32 or len(token) > 128:
        raise HTTPException(status_code=404, detail="This report link is invalid, expired, or already used.")

    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    now = datetime.utcnow()

    # Atomic conditional update prevents two simultaneous scans from both succeeding.
    result = db.execute(
        update(models.ReportAccessGrant)
        .where(
            models.ReportAccessGrant.token_hash == token_hash,
            models.ReportAccessGrant.consumed_at.is_(None),
            models.ReportAccessGrant.expires_at > now,
        )
        .values(consumed_at=now)
    )
    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(status_code=404, detail="This report link is invalid, expired, or already used.")

    grant = db.query(models.ReportAccessGrant).filter(models.ReportAccessGrant.token_hash == token_hash).first()
    user = db.query(models.User).filter(models.User.id == grant.user_id).first()
    if not user:
        db.rollback()
        raise HTTPException(status_code=404, detail="The report owner is no longer available.")

    profile = db.query(models.Profile).filter(models.Profile.user_id == user.id).first()
    documents = (
        db.query(models.Document).filter(models.Document.user_id == user.id)
        .order_by(models.Document.created_at.desc()).all()
    )
    reminders = (
        db.query(models.Reminder).filter(models.Reminder.user_id == user.id)
        .order_by(models.Reminder.due_at.asc()).all()
    )
    conversations = (
        db.query(models.ChatMessage)
        .filter(models.ChatMessage.user_id == user.id, models.ChatMessage.is_private.is_(False))
        .order_by(models.ChatMessage.created_at.desc()).limit(100).all()
    )
    db.commit()
    response.headers["Cache-Control"] = "no-store, private"
    response.headers["Pragma"] = "no-cache"

    return {
        "patient": {"full_name": user.full_name or "Not provided"},
        "generated_at": _iso(now),
        "report_scope": "Records stored in this Aashraya account only. This is not a hospital-network or national medical-record lookup.",
        "profile": ({"preferred_language": profile.language, "support_module": profile.module} if profile else {}),
        "documents": [
            {"filename": doc.filename, "type": doc.doc_type, "extracted_text": doc.extracted_text,
             "extraction_mode": doc.extraction_mode, "uploaded_at": _iso(doc.created_at)}
            for doc in documents
        ],
        "reminders": [
            {"title": item.title, "type": item.rtype, "due_at": _iso(item.due_at),
             "notes": item.notes, "completed": item.done}
            for item in reminders
        ],
        "health_assistant_history": [
            {"role": item.role, "module": item.module, "message": item.content,
             "language": item.language, "triage": item.triage, "created_at": _iso(item.created_at)}
            for item in reversed(conversations)
        ],
        "counts": {"documents": len(documents), "reminders": len(reminders),
                   "assistant_messages_included": len(conversations)},
        "disclaimer": "This report contains user-provided or demo records and is not a diagnosis. Uploaded text may be incomplete or inaccurate; verify original reports and confirm identity before clinical decisions.",
    }
