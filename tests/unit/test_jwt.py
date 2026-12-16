from datetime import UTC, datetime, timedelta

import pytest
from jwt.exceptions import ExpiredSignatureError, InvalidTokenError

from app.core.config import settings
from app.core.jwt import create_access_token, verify_access_token


def test_access_token_creation():
    token = create_access_token("123")

    assert isinstance(token, str)
    assert len(token) > 0


def test_access_token_verification():
    token = create_access_token("123")

    payload = verify_access_token(token)

    assert payload["sub"] == "123"
    assert "exp" in payload


def test_invalid_token_rejected():
    with pytest.raises(InvalidTokenError):
        verify_access_token("invalid.token.value")


def test_expired_token_rejected():
    payload = {
        "sub": "123",
        "exp": datetime.now(UTC) - timedelta(minutes=1),
    }

    token = __import__("jwt").encode(
        payload,
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
    )

    with pytest.raises(ExpiredSignatureError):
        verify_access_token(token)
