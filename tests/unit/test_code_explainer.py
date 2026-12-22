import pytest

from app.ai.code_explainer import (
    AIConfigurationError,
    explain_code_findings,
)


def test_empty_findings_returns_empty_explanations():
    assert explain_code_findings([]) == {"explanations": []}


def test_missing_api_key_raises_configuration_error(monkeypatch):
    monkeypatch.setattr("app.ai.code_explainer.settings.OPENAI_API_KEY", None)

    with pytest.raises(AIConfigurationError, match="OPENAI_API_KEY is not configured"):
        explain_code_findings([{"rule_id": "B603"}])


def test_successful_ai_explanation(monkeypatch):
    from types import SimpleNamespace

    expected = {
        "explanations": [
            {
                "rule_id": "B603",
                "explanation": "Review subprocess input handling",
                "risk": "Potential command injection",
                "suggestion": "Validate input before use",
            }
        ]
    }

    class FakeCompletions:
        def create(self, **kwargs):
            return SimpleNamespace(
                choices=[
                    SimpleNamespace(
                        message=SimpleNamespace(
                            content=__import__("json").dumps(expected)
                        )
                    )
                ]
            )

    class FakeOpenAI:
        def __init__(self, **kwargs):
            self.chat = SimpleNamespace(
                completions=FakeCompletions()
            )

    monkeypatch.setattr("app.ai.code_explainer.settings.OPENAI_API_KEY", "test-key")
    monkeypatch.setattr("app.ai.code_explainer.OpenAI", FakeOpenAI)

    result = explain_code_findings([{"rule_id": "B603"}])

    assert result == expected


def test_invalid_ai_json_raises_service_error(monkeypatch):
    from types import SimpleNamespace

    from app.ai.code_explainer import AIServiceError

    class FakeCompletions:
        def create(self, **kwargs):
            return SimpleNamespace(
                choices=[
                    SimpleNamespace(
                        message=SimpleNamespace(content="not-valid-json")
                    )
                ]
            )

    class FakeOpenAI:
        def __init__(self, **kwargs):
            self.chat = SimpleNamespace(completions=FakeCompletions())

    monkeypatch.setattr("app.ai.code_explainer.settings.OPENAI_API_KEY", "test-key")
    monkeypatch.setattr("app.ai.code_explainer.OpenAI", FakeOpenAI)

    with pytest.raises(AIServiceError, match="AI returned an invalid response"):
        explain_code_findings([{"rule_id": "B603"}])


def test_openai_failure_raises_service_error(monkeypatch):
    from app.ai.code_explainer import AIServiceError

    class FakeOpenAI:
        def __init__(self, **kwargs):
            raise RuntimeError("Simulated API failure")

    monkeypatch.setattr("app.ai.code_explainer.settings.OPENAI_API_KEY", "test-key")
    monkeypatch.setattr("app.ai.code_explainer.OpenAI", FakeOpenAI)

    with pytest.raises(AIServiceError, match="AI explanation request failed"):
        explain_code_findings([{"rule_id": "B603"}])


def test_empty_ai_response_raises_service_error(monkeypatch):
    from types import SimpleNamespace

    from app.ai.code_explainer import AIServiceError

    class FakeCompletions:
        def create(self, **kwargs):
            return SimpleNamespace(
                choices=[SimpleNamespace(message=SimpleNamespace(content=""))]
            )

    class FakeOpenAI:
        def __init__(self, **kwargs):
            self.chat = SimpleNamespace(completions=FakeCompletions())

    monkeypatch.setattr("app.ai.code_explainer.settings.OPENAI_API_KEY", "test-key")
    monkeypatch.setattr("app.ai.code_explainer.OpenAI", FakeOpenAI)

    with pytest.raises(AIServiceError, match="AI returned an empty response"):
        explain_code_findings([{"rule_id": "B603"}])


def test_invalid_response_structure_raises_service_error(monkeypatch):
    from types import SimpleNamespace

    from app.ai.code_explainer import AIServiceError

    class FakeCompletions:
        def create(self, **kwargs):
            return SimpleNamespace(
                choices=[
                    SimpleNamespace(
                        message=SimpleNamespace(content="{\"result\": \"invalid\"}")
                    )
                ]
            )

    class FakeOpenAI:
        def __init__(self, **kwargs):
            self.chat = SimpleNamespace(completions=FakeCompletions())

    monkeypatch.setattr("app.ai.code_explainer.settings.OPENAI_API_KEY", "test-key")
    monkeypatch.setattr("app.ai.code_explainer.OpenAI", FakeOpenAI)

    with pytest.raises(AIServiceError, match="AI response has an invalid structure"):
        explain_code_findings([{"rule_id": "B603"}])


def test_offline_fixer_adds_function_docstring():
    from app.ai.code_explainer import suggest_code_fix

    source = "def calculate_total(a, b):\n    return a + b\n"

    result = suggest_code_fix(
        source,
        {"rule_id": "missing-docstring", "message": "Function is missing a docstring", "line": 1},
    )

    assert '"""TODO: Describe what this function does."""' in result["suggested_code"]
    assert "return a + b" in result["suggested_code"]
    assert "placeholder docstring" in result["explanation"]


def test_offline_fixer_supports_async_function():
    from app.ai.code_explainer import suggest_code_fix

    source = "async def fetch_data():\n    return None\n"

    result = suggest_code_fix(
        source,
        {"rule_id": "missing-docstring", "message": "Missing docstring", "line": 1},
    )

    assert '"""TODO: Describe what this function does."""' in result["suggested_code"]


def test_b608_returns_manual_sql_remediation_without_changing_source():
    from app.ai.code_explainer import suggest_code_fix

    source = (
        "def authenticate_user(username):\\n"
        "    query = \"SELECT * FROM users WHERE name = '\" + username\\n"
        "    return query\\n"
    )

    result = suggest_code_fix(
        source,
        {"rule_id": "B608", "message": "Possible SQL injection"},
    )

    assert result["suggested_code"] == source
    assert result["requires_manual_review"] is True
    assert "parameterized query" in result["sql_suggestion"]
    assert "driver" in result["sql_suggestion"]
    assert "original source was preserved" in result["explanation"]



def test_b105_returns_credential_remediation_without_changing_source():
    from app.ai.code_explainer import suggest_code_fix
    from app.schemas.code_review import CodeFixResponse

    source = 'APP_PASSWORD = "example-placeholder"\n'

    result = suggest_code_fix(
        source,
        {"rule_id": "B105", "message": "Possible hardcoded password"},
    )

    response = CodeFixResponse(**result)

    assert response.suggested_code == source
    assert response.requires_manual_review is True
    assert "environment variable" in response.credential_suggestion
    assert "os.getenv" in response.credential_suggestion
    assert "original source was preserved" in response.explanation


@pytest.mark.parametrize(
    ("rule_id", "expected_text"),
    [
        ("B110", "silently ignoring exceptions"),
        ("B404", "subprocess is necessary"),
        ("B603", "shell=True"),
        ("B607", "absolute path"),
    ],
)
def test_subprocess_and_exception_rules_return_manual_security_guidance(
    rule_id, expected_text
):
    from app.ai.code_explainer import suggest_code_fix
    from app.schemas.code_review import CodeFixResponse

    source = "def run_task(value):\\n    return value\\n"
    result = suggest_code_fix(
        source,
        {"rule_id": rule_id, "message": "Security finding"},
    )
    response = CodeFixResponse(**result)

    assert response.suggested_code == source
    assert response.requires_manual_review is True
    assert expected_text in response.security_suggestion
    assert "Original source was preserved" in response.explanation


def test_offline_fixer_does_not_change_syntax_errors():
    from app.ai.code_explainer import suggest_code_fix

    source = "def broken(:\n    pass\n"

    result = suggest_code_fix(
        source,
        {"rule_id": "missing-docstring", "message": "Missing docstring", "line": 1},
    )

    assert result["suggested_code"] == source
    assert "syntax error" in result["explanation"]


def test_offline_fixer_removes_unused_import():
    from app.ai.code_explainer import suggest_code_fix

    source = "import os\n\ndef greet():\n    return 'Hello'\n"

    result = suggest_code_fix(
        source,
        {
            "rule": "unused-import",
            "message": "Imported name 'os' is never used.",
            "line": 1,
        },
    )

    assert "import os" not in result["suggested_code"]
    assert "def greet():" in result["suggested_code"]


def test_offline_fixer_preserves_import_name_case():
    from app.ai.code_explainer import suggest_code_fix

    source = "from pathlib import Path\n"

    result = suggest_code_fix(
        source,
        {
            "rule": "unused-import",
            "message": "Imported name 'Path' is never used.",
            "line": 1,
        },
    )

    assert "from pathlib import Path" not in result["suggested_code"]


def test_offline_fixer_preserves_multiple_imports():
    from app.ai.code_explainer import suggest_code_fix

    source = "import os, sys\n"

    result = suggest_code_fix(
        source,
        {
            "rule": "unused-import",
            "message": "Imported name 'os' is never used.",
            "line": 1,
        },
    )

    assert result["suggested_code"] == source
    assert "unchanged" in result["explanation"]


def test_offline_fixer_preserves_imports_with_inline_comments():
    from app.ai.code_explainer import suggest_code_fix

    source = "import os  # required for compatibility\n"

    result = suggest_code_fix(
        source,
        {
            "rule": "unused-import",
            "message": "Imported name 'os' is never used.",
            "line": 1,
        },
    )

    assert result["suggested_code"] == source
    assert "unchanged" in result["explanation"]
