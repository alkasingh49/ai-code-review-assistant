

def get_auth_headers(test_client):
    test_client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "GitHub Reviewer",
            "email": "github-reviewer@example.com",
            "password": "StrongPassword123",
        },
    )

    login = test_client.post(
        "/api/v1/auth/login",
        json={
            "full_name": "GitHub Reviewer",
            "email": "github-reviewer@example.com",
            "password": "StrongPassword123",
        },
    )

    return {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }


def test_github_pr_review_without_token_returns_401(test_client):
    response = test_client.post(
        "/api/v1/code-reviews/github",
        json={
            "owner": "test-owner",
            "repo": "test-repo",
            "pull_number": 1,
        },
    )

    assert response.status_code == 401


def test_github_pr_review_success(test_client, monkeypatch):
    headers = get_auth_headers(test_client)

    expected = {
        "pull_number": 10,
        "title": "Add feature",
        "url": "https://github.com/test-owner/test-repo/pull/10",
        "total_files": 1,
        "total_findings": 0,
        "files": [
            {
                "filename": "app/main.py",
                "status": "modified",
                "findings": [],
                "total_findings": 0,
            }
        ],
    }

    monkeypatch.setattr(
        "app.api.v1.endpoints.code_reviews.review_github_pull_request",
        lambda owner, repo, pull_number: expected,
    )

    response = test_client.post(
        "/api/v1/code-reviews/github",
        headers=headers,
        json={
            "owner": "test-owner",
            "repo": "test-repo",
            "pull_number": 10,
        },
    )

    assert response.status_code == 200
    assert response.json() == expected


def test_github_pr_review_without_token_configuration_returns_503(
    test_client,
    monkeypatch,
):
    headers = get_auth_headers(test_client)

    def missing_token(owner, repo, pull_number):
        raise ValueError("GITHUB_TOKEN is not configured")

    monkeypatch.setattr(
        "app.api.v1.endpoints.code_reviews.review_github_pull_request",
        missing_token,
    )

    response = test_client.post(
        "/api/v1/code-reviews/github",
        headers=headers,
        json={
            "owner": "test-owner",
            "repo": "test-repo",
            "pull_number": 10,
        },
    )

    assert response.status_code == 503


def test_github_pr_review_github_api_error_returns_502(test_client, monkeypatch):
    from app.integrations.github.client import GitHubAPIError

    headers = get_auth_headers(test_client)

    def github_error(owner, repo, pull_number):
        raise GitHubAPIError("Failed to fetch pull request")

    monkeypatch.setattr(
        "app.api.v1.endpoints.code_reviews.review_github_pull_request",
        github_error,
    )

    response = test_client.post(
        "/api/v1/code-reviews/github",
        headers=headers,
        json={
            "owner": "test-owner",
            "repo": "test-repo",
            "pull_number": 10,
        },
    )

    assert response.status_code == 502
