from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.db.models.user import User
from app.schemas.user import UserCreate


def create_user(db: Session, user_data: UserCreate) -> User:
    existing_user = db.scalar(select(User).where(User.email == user_data.email))

    if existing_user:
        raise ValueError("Email is already registered")

    new_user = User(
        full_name=user_data.full_name.strip(),
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


from app.core.jwt import create_access_token
from app.core.security import verify_password
from app.schemas.user import UserLogin


def authenticate_user(db: Session, login_data: UserLogin) -> str | None:
    user = db.scalar(select(User).where(User.email == login_data.email))

    if not user:
        return None

    if not verify_password(login_data.password, user.hashed_password):
        return None

    if not user.is_active:
        return None

    return create_access_token(str(user.id))
