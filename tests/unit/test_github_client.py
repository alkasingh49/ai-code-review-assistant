import httpx
import pytest

from app.integrations.github.client import GitHubAPIError, GitHubClient


def test_github_client_requires_token():
    with pytest.raises(ValueError, match="GITHUB_TOKEN is not configured"):
        GitHubClient(token="")


def test_get_pull_request_success():
    def handler(request):
        assert request.url.path == "/repos/test-owner/test-repo/pulls/1"
        assert request.headers["Authorization"] == "Bearer test-token"
        return httpx.Response(
            200,
            json={"number": 1, "title": "Test PR"},
        )

    transport = httpx.MockTransport(handler)
    client = GitHubClient(token="test-token", transport=transport)

    try:
        result = client.get_pull_request("test-owner", "test-repo", 1)
        assert result["number"] == 1
        assert result["title"] == "Test PR"
    finally:
        client.close()


def test_get_pull_request_api_error():
    def handler(request):
        return httpx.Response(404, json={"message": "Not Found"})

    transport = httpx.MockTransport(handler)
    client = GitHubClient(token="test-token", transport=transport)

    try:
        with pytest.raises(GitHubAPIError, match="Failed to fetch pull request"):
            client.get_pull_request("test-owner", "test-repo", 1)
    finally:
        client.close()


def test_get_pull_request_files_success():
    def handler(request):
        assert request.url.path == "/repos/test-owner/test-repo/pulls/1/files"
        return httpx.Response(
            200,
            json=[
                {
                    "filename": "app/main.py",
                    "status": "modified",
                    "patch": "@@ -1 +1 @@",
                }
            ],
        )

    transport = httpx.MockTransport(handler)
    client = GitHubClient(token="test-token", transport=transport)

    try:
        files = client.get_pull_request_files("test-owner", "test-repo", 1)
        assert len(files) == 1
        assert files[0]["filename"] == "app/main.py"
        assert files[0]["status"] == "modified"
    finally:
        client.close()


def test_get_pull_request_files_pagination():
    requested_pages = []

    def handler(request):
        page = int(request.url.params["page"])
        requested_pages.append(page)

        assert request.url.params["per_page"] == "100"

        if page == 1:
            return httpx.Response(
                200,
                json=[{"filename": f"file_{i}.py"} for i in range(100)],
            )

        return httpx.Response(
            200,
            json=[{"filename": "extra_file.py"}],
        )

    transport = httpx.MockTransport(handler)
    client = GitHubClient(token="test-token", transport=transport)

    try:
        files = client.get_pull_request_files("test-owner", "test-repo", 1)

        assert len(files) == 101
        assert files[-1]["filename"] == "extra_file.py"
        assert requested_pages == [1, 2]
    finally:
        client.close()


def test_get_file_content_success():
    import base64

    encoded = base64.b64encode(b"print('hello')").decode()

    def handler(request):
        assert request.url.path == "/repos/test-owner/test-repo/contents/app/main.py"
        assert request.url.params["ref"] == "test-sha"
        return httpx.Response(
            200,
            json={"encoding": "base64", "content": encoded},
        )

    client = GitHubClient(
        token="test-token",
        transport=httpx.MockTransport(handler),
    )

    try:
        content = client.get_file_content(
            "test-owner", "test-repo", "app/main.py", "test-sha"
        )
        assert content == "print('hello')"
    finally:
        client.close()


def test_get_file_content_unsupported_encoding():
    def handler(request):
        return httpx.Response(
            200,
            json={"encoding": "none", "content": ""},
        )

    client = GitHubClient(
        token="test-token",
        transport=httpx.MockTransport(handler),
    )

    try:
        with pytest.raises(GitHubAPIError, match="Unsupported GitHub file content format"):
            client.get_file_content(
                "test-owner", "test-repo", "app/main.py", "test-sha"
            )
    finally:
        client.close()
