"""Auth routes: signup, login, current user."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _make_profile(db: Session, user: models.User, language: str, module: str) -> None:
    db.add(models.Profile(user_id=user.id, language=language, module=module))
    db.commit()


@router.post("/signup", response_model=schemas.TokenOut)
def signup(data: schemas.SignupIn, db: Session = Depends(get_db)):
    email = data.email.strip().lower()
    if "@" not in email or len(data.password) < 6:
        raise HTTPException(status_code=400, detail="Valid email and password of 6+ characters required")
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = models.User(
        email=email,
        password_hash=auth.hash_password(data.password),
        full_name=data.full_name.strip(),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    _make_profile(db, user, data.language, data.module)
    return schemas.TokenOut(token=auth.create_token(user.id), user=user)


@router.post("/login", response_model=schemas.TokenOut)
def login(data: schemas.LoginIn, db: Session = Depends(get_db)):
    email = data.email.strip().lower()
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user or not auth.verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return schemas.TokenOut(token=auth.create_token(user.id), user=user)


@router.get("/me", response_model=schemas.UserOut)
def me(user: models.User = Depends(auth.get_current_user)):
    return user
