"""Document text extraction.

- Digital PDFs: real text extraction (pypdf).
- Plain-text files: read directly (real).
- Images / scanned PDFs: OCR engine is not available in this environment,
  so we return a CLEARLY LABELLED demo extraction instead of pretending.
  (If pytesseract+tesseract are installed, real OCR activates automatically.)
"""
from pathlib import Path

DEMO_OCR_TEXT = (
    "LIFECARE DEMO OCR RESULT (clearly labelled demonstration)\n"
    "-----------------------------\n"
    "The OCR engine is not available in this demonstration environment.\n"
    "In production this screen shows text extracted from your uploaded image\n"
    "or scanned report using OCR, then explained in plain language.\n\n"
    "For a fully working demonstration of the explanation pipeline, please:\n"
    "1. Upload a digital PDF or .txt medical report, or\n"
    "2. Use one of the clearly-labelled SAMPLE reports provided in this app.\n\n"
    "SAMPLE EXTRACTED CONTENT (demo data only):\n"
    "Hemoglobin: 11.2 g/dL (LOW) | Fasting Blood Glucose: 168 mg/dL (HIGH)\n"
    "HbA1c: 8.1% (HIGH) | LDL Cholesterol: 152 mg/dL (HIGH)\n"
)


def extract_text(path: str, filename: str) -> tuple[str, str]:
    """Return (extracted_text, extraction_mode)."""
    ext = Path(filename).suffix.lower()

    if ext == ".pdf":
        try:
            from pypdf import PdfReader

            reader = PdfReader(path)
            text = "\n".join((page.extract_text() or "") for page in reader.pages)
            if text.strip():
                return text, "pdf-text"
            # scanned pdf without text layer -> try real OCR if present, else demo
            ocr = _try_ocr(path)
            if ocr:
                return ocr, "ocr"
            return DEMO_OCR_TEXT, "ocr-demo"
        except Exception:
            return DEMO_OCR_TEXT, "ocr-demo"

    if ext in {".txt", ".md", ".csv", ".json", ".log"}:
        try:
            return Path(path).read_text(encoding="utf-8", errors="replace"), "text"
        except Exception:
            return DEMO_OCR_TEXT, "ocr-demo"

    # images and anything else
    ocr = _try_ocr(path)
    if ocr:
        return ocr, "ocr"
    return DEMO_OCR_TEXT, "ocr-demo"


def _try_ocr(path: str) -> str:
    try:
        import pytesseract  # noqa: F401
        from PIL import Image  # noqa: F401

        import pytesseract
        from PIL import Image

        return pytesseract.image_to_string(Image.open(path))
    except Exception:
        return ""
