from app.analyzers.python_ast_analyzer import analyze_python_code


def test_detects_syntax_error():
    findings = analyze_python_code("def hello(:")
    assert findings[0]["rule"] == "syntax-error"
    assert findings[0]["severity"] == "critical"


def test_detects_missing_docstring():
    findings = analyze_python_code("def hello():\n    return 'hello'")
    assert any(item["rule"] == "missing-docstring" for item in findings)


def test_detects_broad_exception():
    code = "def hello():\n    try:\n        pass\n    except Exception:\n        pass"
    findings = analyze_python_code(code)
    assert any(item["rule"] == "broad-exception" for item in findings)


def test_clean_function_has_no_findings():
    code = 'def hello():\n    """Return a greeting."""\n    return "hello"'
    assert analyze_python_code(code) == []


def test_detects_unused_import():
    code = "import os\n\ndef greet():\n    \"\"\"Return greeting.\"\"\"\n    return 'Hello'"
    findings = analyze_python_code(code)

    assert any(item["rule"] == "unused-import" for item in findings)


def test_detects_unused_from_import():
    code = "from pathlib import Path\n"
    findings = analyze_python_code(code)

    assert any(
        item["rule"] == "unused-import"
        and "Path" in item["message"]
        for item in findings
    )
