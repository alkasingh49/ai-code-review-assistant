from unittest.mock import MagicMock, patch

from app.services.github_pr_review_service import review_github_pull_request


@patch("app.services.github_pr_review_service.analyze_security")
@patch("app.services.github_pr_review_service.analyze_python_code")
@patch("app.services.github_pr_review_service.GitHubClient")
def test_review_github_pull_request_success(
    mock_client_class,
    mock_analyze_python,
    mock_analyze_security,
):
    client = MagicMock()
    mock_client_class.return_value = client

    client.get_pull_request.return_value = {
        "number": 10,
        "title": "Add feature",
        "html_url": "https://github.com/test-owner/test-repo/pull/10",
        "head": {"sha": "test-sha"},
    }

    client.get_pull_request_files.return_value = [
        {"filename": "app/main.py", "status": "modified"},
        {"filename": "README.md", "status": "modified"},
        {"filename": "old.py", "status": "removed"},
    ]

    client.get_file_content.return_value = "print('hello')"
    mock_analyze_python.return_value = [
        {"rule": "test-rule", "severity": "low"}
    ]
    mock_analyze_security.return_value = []

    result = review_github_pull_request(
        "test-owner",
        "test-repo",
        10,
    )

    client.get_file_content.assert_called_once_with(
        "test-owner",
        "test-repo",
        "app/main.py",
        "test-sha",
    )
    mock_analyze_python.assert_called_once_with("print('hello')")
    mock_analyze_security.assert_called_once_with("print('hello')")

    assert result["pull_number"] == 10
    assert result["total_files"] == 3
    assert result["total_findings"] == 1
    assert result["files"][0]["filename"] == "app/main.py"
    assert result["files"][0]["total_findings"] == 1
    assert result["files"][1]["findings"] == []
    assert result["files"][2]["findings"] == []
    client.close.assert_called_once()


@patch("app.services.github_pr_review_service.GitHubClient")
def test_review_github_pull_request_closes_client_on_error(
    mock_client_class,
):
    client = MagicMock()
    mock_client_class.return_value = client
    client.get_pull_request.side_effect = RuntimeError("Test error")

    import pytest

    with pytest.raises(RuntimeError, match="Test error"):
        review_github_pull_request("test-owner", "test-repo", 10)

    client.close.assert_called_once()
