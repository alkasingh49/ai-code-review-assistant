from pydantic import BaseModel, Field


class CodeReviewRequest(BaseModel):
    source_code: str = Field(min_length=1, max_length=50000)


class CodeFinding(BaseModel):
    rule: str
    severity: str
    message: str
    line: int | None = None


class CodeReviewResponse(BaseModel):
    findings: list[CodeFinding]
    total_findings: int
