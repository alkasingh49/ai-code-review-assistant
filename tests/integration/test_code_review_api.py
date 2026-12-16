def get_auth_headers(test_client):
    test_client.post(
        "/api/v1/auth/register",
        json={
            "email": "reviewer@example.com",
            "password": "StrongPassword123",
        },
    )

    login = test_client.post(
        "/api/v1/auth/login",
        json={
            "email": "reviewer@example.com",
            "password": "StrongPassword123",
        },
    )

    token = login.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_code_review_without_token_returns_401(test_client):
    response = test_client.post(
        "/api/v1/code-reviews/",
        json={"source_code": "print('Hello')"},
    )

    assert response.status_code == 401


def test_code_review_detects_unused_import(test_client):
    headers = get_auth_headers(test_client)

    response = test_client.post(
        "/api/v1/code-reviews/",
        headers=headers,
        json={
            "source_code": (
                "import os\n"
                "def greet():\n"
                '    """Return a greeting."""\n'
                '    return "Hello"\n'
            )
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["total_findings"] >= 1
    assert any(
        finding["rule"] == "unused-import"
        for finding in data["findings"]
    )


def test_code_review_clean_code_returns_no_findings(test_client):
    headers = get_auth_headers(test_client)

    response = test_client.post(
        "/api/v1/code-reviews/",
        headers=headers,
        json={
            "source_code": (
                'def greet():\n'
                '    """Return a greeting."""\n'
                '    return "Hello"\n'
            )
        },
    )

    assert response.status_code == 200
    assert response.json()["findings"] == []
    assert response.json()["total_findings"] == 0


def test_code_review_empty_source_returns_422(test_client):
    headers = get_auth_headers(test_client)

    response = test_client.post(
        "/api/v1/code-reviews/",
        headers=headers,
        json={"source_code": ""},
    )

    assert response.status_code == 422


def test_code_review_syntax_error(test_client):
    headers = get_auth_headers(test_client)

    response = test_client.post(
        "/api/v1/code-reviews/",
        headers=headers,
        json={"source_code": "def broken(:"},
    )

    assert response.status_code == 200
    assert response.json()["findings"][0]["rule"] == "syntax-error"
