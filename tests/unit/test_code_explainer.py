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
