"""LIFECARE data model. Privacy-conscious: minimal PII, permission-based caregiver access."""
from datetime import datetime

from sqlalchemy import JSON, Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship

from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, default="")
    role = Column(String, default="user")  # user | caregiver
    created_at = Column(DateTime, default=datetime.utcnow)

    profile = relationship("Profile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="user", cascade="all, delete-orphan")
    reminders = relationship("Reminder", back_populates="user", cascade="all, delete-orphan")
    messages = relationship("ChatMessage", back_populates="user", cascade="all, delete-orphan")
    report_access_grants = relationship("ReportAccessGrant", back_populates="user", cascade="all, delete-orphan")


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    language = Column(String, default="en")            # en | ne
    module = Column(String, default="youth")           # youth | elder | condition
    font_scale = Column(Float, default=1.0)            # accessibility
    high_contrast = Column(Boolean, default=False)
    large_buttons = Column(Boolean, default=False)
    voice_enabled = Column(Boolean, default=False)
    # Optional caregiver access — strictly permission-based
    caregiver_name = Column(String, default="")
    caregiver_phone = Column(String, default="")
    caregiver_consent = Column(Boolean, default=False)

    user = relationship("User", back_populates="profile")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # null = anonymous
    module = Column(String, default="general")
    role = Column(String, default="user")              # user | assistant
    content = Column(Text, default="")
    language = Column(String, default="en")
    sources = Column(JSON, default=list)
    triage = Column(String, default="none")            # none | routine | soon | urgent
    is_private = Column(Boolean, default=False)        # not persisted when True
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="messages")


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    filename = Column(String, default="")
    doc_type = Column(String, default="report")        # lab | prescription | report | other
    extracted_text = Column(Text, default="")
    extraction_mode = Column(String, default="pdf-text")  # pdf-text | text | ocr-demo | sample
    size_bytes = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="documents")


class Reminder(Base):
    __tablename__ = "reminders"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, default="")
    rtype = Column(String, default="appointment")      # appointment | medication | followup | careplan
    due_at = Column(DateTime, default=datetime.utcnow)
    notes = Column(Text, default="")
    done = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="reminders")


class RewardEvent(Base):
    __tablename__ = "reward_events"
    __table_args__ = (UniqueConstraint("user_id", "action_key", name="uq_reward_user_action"),)

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    action_key = Column(String(80), nullable=False)
    points = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class ReportAccessGrant(Base):
    """Short-lived, single-use bearer grant for a patient-authorized report share."""
    __tablename__ = "report_access_grants"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    token_hash = Column(String(64), unique=True, nullable=False, index=True)
    expires_at = Column(DateTime, nullable=False, index=True)
    consumed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="report_access_grants")
