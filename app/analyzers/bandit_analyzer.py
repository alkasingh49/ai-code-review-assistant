import tempfile
from pathlib import Path

from bandit.core import config, manager


def analyze_security(source_code: str) -> list[dict]:
    if not source_code or not source_code.strip():
        return []

    if len(source_code) > 50000:
        raise ValueError("Source code exceeds the 50000 character limit")

    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w", suffix=".py", encoding="utf-8", delete=False
        ) as temp_file:
            temp_file.write(source_code)
            temp_path = temp_file.name

        scanner = manager.BanditManager(config.BanditConfig(), "file")
        scanner.discover_files([temp_path])
        scanner.run_tests()

        return [
            {
                "rule_id": issue.test_id,
                "severity": issue.severity,
                "confidence": issue.confidence,
                "message": issue.text,
                "line": issue.lineno,
                "cwe": issue.cwe.as_dict(),
            }
            for issue in scanner.get_issue_list()
        ]
    finally:
        if temp_path and Path(temp_path).exists():
            Path(temp_path).unlink()
