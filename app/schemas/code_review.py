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


class GitDiffReviewRequest(BaseModel):
    diff_text: str = Field(min_length=1, max_length=200000)


class GitDiffReviewResponse(BaseModel):
    files: list[dict]
    total_files: int
    total_added_lines: int
    total_deleted_lines: int


class SecurityReviewRequest(BaseModel):
    source_code: str = Field(min_length=1, max_length=50000)


class SecurityFinding(BaseModel):
    rule_id: str
    severity: str
    confidence: str
    message: str
    line: int | None = None
    cwe: dict


class SecurityReviewResponse(BaseModel):
    findings: list[SecurityFinding]
    total_findings: int


class AIExplanationRequest(BaseModel):
    findings: list[dict] = Field(min_length=1, max_length=100)


class AIExplanation(BaseModel):
    rule_id: str
    explanation: str
    risk: str
    suggestion: str


class AIExplanationResponse(BaseModel):
    explanations: list[AIExplanation]


class GitHubPRReviewRequest(BaseModel):
    owner: str = Field(min_length=1, max_length=100, pattern=r"^[A-Za-z0-9-]+$")
    repo: str = Field(min_length=1, max_length=100, pattern=r"^[A-Za-z0-9._-]+$")
    pull_number: int = Field(gt=0)


class GitHubPRFileReview(BaseModel):
    filename: str
    status: str
    findings: list[dict]
    total_findings: int


class GitHubPRReviewResponse(BaseModel):
    pull_number: int
    title: str
    url: str
    total_files: int
    total_findings: int
    files: list[GitHubPRFileReview]


class CodeFixRequest(BaseModel):
    source_code: str = Field(min_length=1, max_length=50000)
    finding: dict


class CodeFixResponse(BaseModel):
    suggested_code: str
    explanation: str
    sql_suggestion: str | None = None
    credential_suggestion: str | None = None
    security_suggestion: str | None = None
    requires_manual_review: bool = False
