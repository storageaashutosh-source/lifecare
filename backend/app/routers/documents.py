"""Medical document management: upload, extraction, plain-language explanation."""
import os
import tempfile

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..config import settings
from ..database import get_db
from ..services.ocr import extract_text
from ..services.simplify import simplify

router = APIRouter(prefix="/api/documents", tags=["documents"])

ALLOWED_EXT = {".pdf", ".txt", ".md", ".csv", ".log", ".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tif", ".tiff"}


@router.get("", response_model=list[schemas.DocumentOut])
def list_documents(user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(models.Document)
        .filter(models.Document.user_id == user.id)
        .order_by(models.Document.created_at.desc())
        .all()
    )


@router.post("/upload", response_model=schemas.DocumentOut)
async def upload(
    file: UploadFile = File(...),
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXT:
        raise HTTPException(status_code=400, detail=f"Unsupported file type '{ext}'. Use PDF, text or image files.")
    content = await file.read()
    if len(content) > settings.MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="File larger than 10 MB")

    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        tmp.write(content)
        tmp_path = tmp.name
    try:
        text, mode = extract_text(tmp_path, file.filename or "document")
    finally:
        os.unlink(tmp_path)

    doc = models.Document(
        user_id=user.id,
        filename=file.filename or "document",
        doc_type="prescription" if "prescri" in (file.filename or "").lower() else "report",
        extracted_text=text,
        extraction_mode=mode,
        size_bytes=len(content),
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


@router.post("/sample/{sample_id}", response_model=schemas.DocumentOut)
def load_sample(
    sample_id: str,
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    """Load a clearly-labelled SAMPLE document for demonstration."""
    import json

    from ..config import KB_DIR

    with open(KB_DIR / "samples.json", encoding="utf-8") as f:
        samples = json.load(f)["samples"]
    sample = next((s for s in samples if s["id"] == sample_id), None)
    if not sample:
        raise HTTPException(status_code=404, detail="Sample not found")

    doc = models.Document(
        user_id=user.id,
        filename=sample["filename"],
        doc_type=sample["doc_type"],
        extracted_text=sample["text"],
        extraction_mode="sample",
        size_bytes=len(sample["text"]),
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


@router.get("/samples")
def list_samples():
    import json

    from ..config import KB_DIR

    with open(KB_DIR / "samples.json", encoding="utf-8") as f:
        return json.load(f)


@router.get("/{doc_id}", response_model=schemas.DocumentOut)
def get_document(doc_id: int, user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    doc = db.query(models.Document).filter(models.Document.id == doc_id, models.Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


@router.get("/{doc_id}/simplified", response_model=schemas.SimplifyOut)
def simplified(
    doc_id: int,
    language: str = "en",
    user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(models.Document).filter(models.Document.id == doc_id, models.Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    result = simplify(doc.extracted_text, language)
    return schemas.SimplifyOut(
        document_id=doc.id,
        language=language,
        summary=result["summary"],
        findings=result["findings"],
        glossary=result["glossary"],
        questions_for_doctor=result["questions_for_doctor"],
        disclaimer=(
            "Educational explanation only. The original document is unchanged and no treatment has been altered. "
            "Only your doctor can interpret results in the context of your health."
            if language != "ne"
            else "यो शैक्षिक व्याख्या मात्र हो। मौलिक कागजात अपरिवर्तित छ र कुनै उपचार बदलिएको छैन। "
            "तपाईंको स्वास्थ्यको सन्दर्भमा नतिजा व्याख्या गर्ने अधिकार तपाईंको डाक्टरको मात्र हो।"
        ),
    )


@router.delete("/{doc_id}")
def delete_document(doc_id: int, user: models.User = Depends(auth.get_current_user), db: Session = Depends(get_db)):
    doc = db.query(models.Document).filter(models.Document.id == doc_id, models.Document.user_id == user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(doc)
    db.commit()
    return {"deleted": True}
