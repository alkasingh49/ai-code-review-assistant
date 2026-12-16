from unittest.mock import MagicMock

import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from app.core.security import (
    get_current_user,
    hash_password,
    verify_password,
)


def test_password_hashing():
    password = "TestPassword123"

    hashed = hash_password(password)

    assert hashed != password
    assert verify_password(password, hashed)


def test_wrong_password_fails():
    hashed = hash_password("CorrectPassword123")

    assert not verify_password("WrongPassword123", hashed)


def test_missing_token_returns_401():
    db = MagicMock()

    with pytest.raises(HTTPException) as exc:
        get_current_user(credentials=None, db=db)

    assert exc.value.status_code == 401


def test_token_without_subject_returns_401(monkeypatch):

    from app.core import security

    monkeypatch.setattr(
        security,
        "verify_access_token",
        lambda token: {},
    )

    credentials = HTTPAuthorizationCredentials(
        scheme="Bearer",
        credentials="fake-token",
    )

    with pytest.raises(HTTPException) as exc:
        security.get_current_user(
            credentials=credentials,
            db=MagicMock(),
        )

    assert exc.value.status_code == 401


def test_invalid_user_id_returns_401(monkeypatch):

    from app.core import security

    monkeypatch.setattr(
        security,
        "verify_access_token",
        lambda token: {"sub": "invalid-id"},
    )

    credentials = HTTPAuthorizationCredentials(
        scheme="Bearer",
        credentials="fake-token",
    )

    with pytest.raises(HTTPException) as exc:
        security.get_current_user(
            credentials=credentials,
            db=MagicMock(),
        )

    assert exc.value.status_code == 401


def test_nonexistent_user_returns_401(monkeypatch):

    from app.core import security

    monkeypatch.setattr(
        security,
        "verify_access_token",
        lambda token: {"sub": "999"},
    )

    db = MagicMock()
    db.get.return_value = None

    credentials = HTTPAuthorizationCredentials(
        scheme="Bearer",
        credentials="fake-token",
    )

    with pytest.raises(HTTPException) as exc:
        security.get_current_user(
            credentials=credentials,
            db=db,
        )

    assert exc.value.status_code == 401


def test_inactive_user_returns_401(monkeypatch):

    from app.core import security

    monkeypatch.setattr(
        security,
        "verify_access_token",
        lambda token: {"sub": "1"},
    )

    inactive_user = MagicMock()
    inactive_user.is_active = False

    db = MagicMock()
    db.get.return_value = inactive_user

    credentials = HTTPAuthorizationCredentials(
        scheme="Bearer",
        credentials="fake-token",
    )

    with pytest.raises(HTTPException) as exc:
        security.get_current_user(
            credentials=credentials,
            db=db,
        )

    assert exc.value.status_code == 401
