import pytest

from app.analyzers.bandit_analyzer import analyze_security


def test_detects_security_findings():
    code = "import subprocess\nsubprocess.call(input())"
    findings = analyze_security(code)

    rule_ids = [finding["rule_id"] for finding in findings]
    assert "B404" in rule_ids
    assert "B603" in rule_ids


def test_safe_code_returns_no_findings():
    code = "def add(a, b):\n    return a + b"
    assert analyze_security(code) == []


def test_rejects_oversized_source_code():
    code = "a" * 50001
    with pytest.raises(ValueError, match="50000 character limit"):
        analyze_security(code)
