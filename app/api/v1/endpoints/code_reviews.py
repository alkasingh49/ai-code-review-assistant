from fastapi import APIRouter, Depends

from app.analyzers.python_ast_analyzer import analyze_python_code
from app.core.security import get_current_user
from app.db.models.user import User
from app.schemas.code_review import (
    CodeFinding,
    CodeReviewRequest,
    CodeReviewResponse,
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
