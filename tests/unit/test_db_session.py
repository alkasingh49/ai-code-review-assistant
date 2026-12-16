from unittest.mock import MagicMock

import app.db.session as db_session


def test_get_db_yields_session(monkeypatch):
    mock_db = MagicMock()

    monkeypatch.setattr(
        db_session,
        "SessionLocal",
        lambda: mock_db,
    )

    generator = db_session.get_db()
    yielded_db = next(generator)

    assert yielded_db is mock_db

    generator.close()

    mock_db.close.assert_called_once()


def test_get_db_closes_session_after_exception(monkeypatch):
    mock_db = MagicMock()

    monkeypatch.setattr(
        db_session,
        "SessionLocal",
        lambda: mock_db,
    )

    generator = db_session.get_db()
    next(generator)

    try:
        generator.throw(RuntimeError("Test database error"))
    except RuntimeError:
        pass

    mock_db.close.assert_called_once()
