from unittest.mock import MagicMock

from app.schemas.user import UserLogin
from app.services.user_service import authenticate_user


def test_authenticate_user_not_found():
    db = MagicMock()
    db.scalar.return_value = None

    login_data = UserLogin(
        email="missing@example.com",
        password="StrongPassword123",
    )

    result = authenticate_user(db, login_data)

    assert result is None


def test_authenticate_inactive_user(monkeypatch):
    from app.services import user_service

    inactive_user = MagicMock()
    inactive_user.hashed_password = "fake-hash"
    inactive_user.is_active = False

    db = MagicMock()
    db.scalar.return_value = inactive_user

    monkeypatch.setattr(
        user_service,
        "verify_password",
        lambda password, hashed_password: True,
    )

    login_data = UserLogin(
        email="inactive@example.com",
        password="StrongPassword123",
    )

    result = authenticate_user(db, login_data)

    assert result is None
