from fastapi import APIRouter, Depends, HTTPException
from pydantic import ValidationError

from app.ai.code_explainer import (
    AIConfigurationError,
    AIServiceError,
    explain_code_findings,
    suggest_code_fix,
)
from app.analyzers.bandit_analyzer import analyze_security
from app.analyzers.git_diff_analyzer import parse_git_diff
from app.analyzers.python_ast_analyzer import analyze_python_code
from app.core.security import get_current_user
from app.db.models.user import User
from app.integrations.github.client import GitHubAPIError
from app.schemas.code_review import (
    AIExplanationRequest,
    AIExplanationResponse,
    CodeFinding,
    CodeFixRequest,
    CodeFixResponse,
    CodeReviewRequest,
    CodeReviewResponse,
    GitDiffReviewRequest,
    GitDiffReviewResponse,
    GitHubPRReviewRequest,
    GitHubPRReviewResponse,
    SecurityFinding,
    SecurityReviewRequest,
    SecurityReviewResponse,
)
from app.services.github_pr_review_service import review_github_pull_request

router = APIRouter()


@router.post("/", response_model=CodeReviewResponse)
def review_code(
    request: CodeReviewRequest,
    current_user: User = Depends(get_current_user),
):
    findings = analyze_python_code(request.source_code)

    return CodeReviewResponse(
        findings=[CodeFinding(**finding) for finding in findings],
        total_findings=len(findings),
    )


@router.post("/diff", response_model=GitDiffReviewResponse)
def review_git_diff(
    request: GitDiffReviewRequest,
    current_user: User = Depends(get_current_user),
):
    files = parse_git_diff(request.diff_text)
    return GitDiffReviewResponse(
        files=files,
        total_files=len(files),
        total_added_lines=sum(len(item["added_lines"]) for item in files),
        total_deleted_lines=sum(len(item["deleted_lines"]) for item in files),
    )


@router.post("/security", response_model=SecurityReviewResponse)
def review_code_security(
    request: SecurityReviewRequest,
    current_user: User = Depends(get_current_user),
):
    findings = analyze_security(request.source_code)

    return SecurityReviewResponse(
        findings=[SecurityFinding(**finding) for finding in findings],
        total_findings=len(findings),
    )


@router.post("/explain", response_model=AIExplanationResponse)
def explain_review_findings(
    request: AIExplanationRequest,
    current_user: User = Depends(get_current_user),
):
    try:
        result = explain_code_findings(request.findings)
        return AIExplanationResponse(**result)
    except AIConfigurationError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except ValidationError as exc:
        raise HTTPException(status_code=502, detail="AI returned an invalid response structure") from exc


@router.post("/github", response_model=GitHubPRReviewResponse)
def review_github_pr(
    request: GitHubPRReviewRequest,
    current_user: User = Depends(get_current_user),
):
    try:
        result = review_github_pull_request(
            request.owner,
            request.repo,
            request.pull_number,
        )
        return GitHubPRReviewResponse(**result)

    except ValueError as exc:
        raise HTTPException(
            status_code=503,
            detail="GitHub integration is not configured",
        ) from exc

    except GitHubAPIError as exc:
        raise HTTPException(
            status_code=502,
            detail=str(exc),
        ) from exc



@router.post("/fix", response_model=CodeFixResponse)
def fix_review_finding(
    request: CodeFixRequest,
    current_user: User = Depends(get_current_user),
):
    try:
        result = suggest_code_fix(request.source_code, request.finding)
        return CodeFixResponse(**result)
    except AIConfigurationError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except AIServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
