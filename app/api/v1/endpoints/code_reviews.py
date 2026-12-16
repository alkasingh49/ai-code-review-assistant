from fastapi import APIRouter, Depends

from app.analyzers.bandit_analyzer import analyze_security
from app.analyzers.git_diff_analyzer import parse_git_diff
from app.analyzers.python_ast_analyzer import analyze_python_code
from app.core.security import get_current_user
from app.db.models.user import User
from app.schemas.code_review import (
    CodeFinding,
    CodeReviewRequest,
    CodeReviewResponse,
    GitDiffReviewRequest,
    GitDiffReviewResponse,
    SecurityFinding,
    SecurityReviewRequest,
    SecurityReviewResponse,
)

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
