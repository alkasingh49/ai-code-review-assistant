from app.analyzers.bandit_analyzer import analyze_security
from app.analyzers.python_ast_analyzer import analyze_python_code
from app.integrations.github.client import GitHubClient


def review_github_pull_request(
    owner: str,
    repo: str,
    pull_number: int,
) -> dict:
    client = GitHubClient()

    try:
        pull_request = client.get_pull_request(owner, repo, pull_number)
        changed_files = client.get_pull_request_files(
            owner,
            repo,
            pull_number,
        )

        head_sha = pull_request["head"]["sha"]
        reviewed_files = []

        for file_data in changed_files:
            filename = file_data.get("filename", "")
            status = file_data.get("status", "unknown")
            findings = []

            if filename.endswith(".py") and status != "removed":
                source_code = client.get_file_content(
                    owner,
                    repo,
                    filename,
                    head_sha,
                )

                if len(source_code) <= 50000:
                    findings.extend(analyze_python_code(source_code))
                    findings.extend(analyze_security(source_code))

            reviewed_files.append(
                {
                    "filename": filename,
                    "status": status,
                    "findings": findings,
                    "total_findings": len(findings),
                }
            )

        return {
            "pull_number": pull_request["number"],
            "title": pull_request["title"],
            "url": pull_request["html_url"],
            "total_files": len(reviewed_files),
            "total_findings": sum(
                item["total_findings"] for item in reviewed_files
            ),
            "files": reviewed_files,
        }

    finally:
        client.close()
