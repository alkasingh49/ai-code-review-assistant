def get_auth_headers(test_client):
    test_client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Review User",
            "email": "reviewer@example.com",
            "password": "StrongPassword123",
        },
    )

    login = test_client.post(
        "/api/v1/auth/login",
        json={
            "full_name": "Review User",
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



def test_git_diff_without_token_returns_401(test_client):
    response = test_client.post("/api/v1/code-reviews/diff", json={"diff_text": "sample diff"})
    assert response.status_code == 401


def test_git_diff_review_success(test_client):
    headers = get_auth_headers(test_client)
    diff = "diff --git a/demo.py b/demo.py\n--- a/demo.py\n+++ b/demo.py\n@@ -1 +1,2 @@\n print(1)\n+print(2)\n"
    response = test_client.post("/api/v1/code-reviews/diff", headers=headers, json={"diff_text": diff})
    assert response.status_code == 200
    data = response.json()
    assert data["total_files"] == 1
    assert data["total_added_lines"] == 1
    assert data["total_deleted_lines"] == 0
    assert data["files"][0]["file_path"] == "demo.py"


def test_git_diff_multiple_files(test_client):
    headers = get_auth_headers(test_client)
    diff = "diff --git a/a.py b/a.py\n--- a/a.py\n+++ b/a.py\n@@ -1 +1,2 @@\n x = 1\n+y = 2\ndiff --git a/b.py b/b.py\n--- a/b.py\n+++ b/b.py\n@@ -1 +1 @@\n-old = 1\n+new = 2\n"
    response = test_client.post("/api/v1/code-reviews/diff", headers=headers, json={"diff_text": diff})
    assert response.status_code == 200
    data = response.json()
    assert data["total_files"] == 2
    assert data["total_added_lines"] == 2
    assert data["total_deleted_lines"] == 1


def test_git_diff_empty_text_returns_422(test_client):
    headers = get_auth_headers(test_client)
    response = test_client.post("/api/v1/code-reviews/diff", headers=headers, json={"diff_text": ""})
    assert response.status_code == 422



def test_security_review_without_token_returns_401(test_client):
    response = test_client.post(
        "/api/v1/code-reviews/security",
        json={"source_code": "print(1)"},
    )
    assert response.status_code == 401


def test_security_review_detects_bandit_findings(test_client):
    headers = get_auth_headers(test_client)
    response = test_client.post(
        "/api/v1/code-reviews/security",
        headers=headers,
        json={"source_code": "import subprocess\nsubprocess.call(input())"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["total_findings"] >= 1
    assert any(item["rule_id"] == "B603" for item in data["findings"])


def test_security_review_clean_code_returns_no_findings(test_client):
    headers = get_auth_headers(test_client)
    response = test_client.post(
        "/api/v1/code-reviews/security",
        headers=headers,
        json={"source_code": "def add(a, b):\n    return a + b"},
    )
    assert response.status_code == 200
    assert response.json()["findings"] == []
    assert response.json()["total_findings"] == 0


def test_ai_explanation_without_token_returns_401(test_client):
    response = test_client.post("/api/v1/code-reviews/explain", json={"findings": [{"rule_id": "B603"}]})
    assert response.status_code == 401


def test_ai_explanation_without_api_key_returns_503(test_client):
    headers = get_auth_headers(test_client)
    response = test_client.post("/api/v1/code-reviews/explain", headers=headers, json={"findings": [{"rule_id": "B603"}]})
    assert response.status_code == 503


def test_ai_explanation_success_with_mock(test_client, monkeypatch):
    headers = get_auth_headers(test_client)
    expected = {"explanations": [{"rule_id": "B603", "explanation": "Review subprocess input handling", "risk": "Potential command injection", "suggestion": "Validate input before use"}]}
    monkeypatch.setattr("app.api.v1.endpoints.code_reviews.explain_code_findings", lambda findings: expected)
    response = test_client.post("/api/v1/code-reviews/explain", headers=headers, json={"findings": [{"rule_id": "B603"}]})
    assert response.status_code == 200
    assert response.json() == expected


def test_ai_explanation_invalid_response_returns_502(test_client, monkeypatch):
    headers = get_auth_headers(test_client)

    def invalid_response(findings):
        return {"explanations": [{"rule_id": "B603"}]}

    monkeypatch.setattr(
        "app.api.v1.endpoints.code_reviews.explain_code_findings",
        invalid_response,
    )

    response = test_client.post(
        "/api/v1/code-reviews/explain",
        headers=headers,
        json={"findings": [{"rule_id": "B603"}]},
    )

    assert response.status_code == 502
    assert response.json()["detail"] == "AI returned an invalid response structure"
