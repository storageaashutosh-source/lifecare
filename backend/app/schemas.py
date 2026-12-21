"""Pydantic request/response schemas."""
from datetime import datetime
from typing import Any, List, Optional

from pydantic import BaseModel, ConfigDict


# ---------- auth ----------
class SignupIn(BaseModel):
    email: str
    password: str
    full_name: str = ""
    language: str = "en"
    module: str = "youth"


class LoginIn(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: str
    created_at: datetime


class TokenOut(BaseModel):
    token: str
    user: UserOut


# ---------- profile ----------
class ProfileIn(BaseModel):
    language: Optional[str] = None
    module: Optional[str] = None
    font_scale: Optional[float] = None
    high_contrast: Optional[bool] = None
    large_buttons: Optional[bool] = None
    voice_enabled: Optional[bool] = None
    caregiver_name: Optional[str] = None
    caregiver_phone: Optional[str] = None
    caregiver_consent: Optional[bool] = None


class ProfileOut(ProfileIn):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int


# ---------- assistant ----------
class AskIn(BaseModel):
    question: str
    module: str = "general"
    language: str = "en"
    anonymous: bool = False


class SourceOut(BaseModel):
    title: str
    source: str
    url: str
    score: float


class AskOut(BaseModel):
    answer: str
    language: str
    sources: List[SourceOut] = []
    triage: str = "none"
    triage_message: str = ""
    disclaimer: str
    demo_mode: bool = True
    related: List[str] = []


# ---------- documents ----------
class DocumentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    filename: str
    doc_type: str
    extracted_text: str
    extraction_mode: str
    size_bytes: int
    created_at: datetime


class SimplifyOut(BaseModel):
    document_id: int
    language: str
    summary: str
    findings: List[dict]
    glossary: List[dict]
    questions_for_doctor: List[str]
    disclaimer: str


# ---------- reminders ----------
class ReminderIn(BaseModel):
    title: str
    rtype: str = "appointment"
    due_at: Optional[datetime] = None
    notes: str = ""


class ReminderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    rtype: str
    due_at: datetime
    notes: str
    done: bool


# ---------- misc ----------
class DirectoryQuery(BaseModel):
    category: Optional[str] = None
    district: Optional[str] = None


class ReportAccessCreateIn(BaseModel):
    consent: bool


class ReportAccessCreateOut(BaseModel):
    qr_data_url: str
    access_url: str
    expires_at: datetime


class ReportAccessRedeemIn(BaseModel):
    token: str
