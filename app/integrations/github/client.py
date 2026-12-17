import base64

import httpx

from app.core.config import settings


class GitHubAPIError(Exception):
    pass


class GitHubClient:
    BASE_URL = "https://api.github.com"

    def __init__(self, token: str | None = None, transport: httpx.BaseTransport | None = None):
        self.token = token if token is not None else settings.GITHUB_TOKEN

        if not self.token:
            raise ValueError("GITHUB_TOKEN is not configured")

        self.client = httpx.Client(
            base_url=self.BASE_URL,
            headers={
                "Accept": "application/vnd.github+json",
                "Authorization": f"Bearer {self.token}",
                "X-GitHub-Api-Version": "2022-11-28",
            },
            timeout=15.0,
            transport=transport,
        )

    def get_pull_request(self, owner: str, repo: str, pull_number: int) -> dict:
        try:
            response = self.client.get(
                f"/repos/{owner}/{repo}/pulls/{pull_number}"
            )
            response.raise_for_status()
            return response.json()
        except httpx.HTTPError as exc:
            raise GitHubAPIError("Failed to fetch pull request") from exc

    def get_pull_request_files(
        self,
        owner: str,
        repo: str,
        pull_number: int,
    ) -> list[dict]:
        files = []
        page = 1

        try:
            while True:
                response = self.client.get(
                    f"/repos/{owner}/{repo}/pulls/{pull_number}/files",
                    params={"per_page": 100, "page": page},
                )
                response.raise_for_status()
                page_files = response.json()

                if not isinstance(page_files, list):
                    raise GitHubAPIError("Invalid response while fetching pull request files")

                files.extend(page_files)

                if len(page_files) < 100:
                    break

                page += 1

            return files
        except httpx.HTTPError as exc:
            raise GitHubAPIError("Failed to fetch pull request files") from exc

    def get_file_content(
        self,
        owner: str,
        repo: str,
        path: str,
        ref: str,
    ) -> str:
        try:
            response = self.client.get(
                f"/repos/{owner}/{repo}/contents/{path}",
                params={"ref": ref},
            )
            response.raise_for_status()
            data = response.json()

            if not isinstance(data, dict):
                raise GitHubAPIError("Invalid GitHub file content response")

            if data.get("encoding") != "base64" or "content" not in data:
                raise GitHubAPIError("Unsupported GitHub file content format")

            return base64.b64decode(data["content"]).decode("utf-8")
        except (httpx.HTTPError, ValueError, UnicodeDecodeError) as exc:
            raise GitHubAPIError("Failed to fetch GitHub file content") from exc

    def close(self) -> None:
        self.client.close()
