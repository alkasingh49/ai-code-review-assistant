
# AI Code Review Assistant

An AI-powered code review backend built using FastAPI. It analyzes Python source code, detects security vulnerabilities, reviews Git diffs, generates AI-powered explanations, and reviews GitHub Pull Requests.

## Features

- JWT-based user authentication
- Python AST-based static code analysis
- Security vulnerability detection using Bandit
- Git diff analysis
- AI-powered code finding explanations
- GitHub Pull Request integration
- Structured API responses using Pydantic
- PostgreSQL database integration
- Unit and integration testing

## Technology Stack

- Python 3.12
- FastAPI
- Pydantic
- PostgreSQL
- SQLAlchemy
- Alembic
- Python AST
- Bandit
- OpenAI API
- GitHub REST API
- HTTPX
- PyJWT
- Argon2
- Pytest
- pytest-cov
- Ruff
- Uvicorn

## Project Structure

```text
app/
├── ai/
├── analyzers/
├── api/
│   └── v1/
│       └── endpoints/
├── core/
├── db/
├── integrations/
│   └── github/
├── schemas/
├── services/
└── main.py

tests/
├── unit/
└── integration/
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Root endpoint |
| GET | `/api/v1/health` | Health check |
| POST | `/api/v1/auth/register` | Register user |
| POST | `/api/v1/auth/login` | User login |
| GET | `/api/v1/users/me` | Get current user |
| POST | `/api/v1/code-reviews/` | Analyze Python code |
| POST | `/api/v1/code-reviews/diff` | Analyze Git diff |
| POST | `/api/v1/code-reviews/security` | Security analysis |
| POST | `/api/v1/code-reviews/explain` | AI finding explanations |
| POST | `/api/v1/code-reviews/github` | Review GitHub PR |

Protected endpoints require JWT Bearer authentication.

## GitHub Pull Request Review

The GitHub integration:

- Fetches Pull Request details.
- Retrieves changed files.
- Fetches Python source files from the PR head commit.
- Runs AST and Bandit analysis.
- Returns structured findings for each reviewed file.

Example request:

```bash
curl -X POST "http://127.0.0.1:8000/api/v1/code-reviews/github" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"owner":"test-owner","repo":"test-repo","pull_number":10}'
```

## Installation

Clone the repository:

```bash
git clone https://github.com/alkasingh49/ai-code-review-assistant.git
cd ai-code-review-assistant

python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt
```

## Environment Configuration

Create your local environment file:

```bash
cp .env.example .env
```

Configure the following variables:

| Variable | Description |
|---|---|
| `DB_USER` | PostgreSQL username |
| `DB_PASSWORD` | PostgreSQL password |
| `DB_HOST` | Database host |
| `DB_PORT` | PostgreSQL port |
| `DB_NAME` | Database name |
| `JWT_SECRET_KEY` | JWT signing secret |
| `OPENAI_API_KEY` | OpenAI API key |
| `OPENAI_MODEL` | OpenAI model name |
| `GITHUB_TOKEN` | GitHub token for PR access |
| `REDIS_URL` | Redis connection URL |

Never commit `.env` or real credentials to Git.

## Database Migration

Make sure PostgreSQL is running and database credentials are configured.

```bash
alembic upgrade head
```

## Run the Application

```bash
uvicorn app.main:app --reload
```

API documentation:

- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

## Testing

Run all tests:

```bash
pytest -q
```

Run tests with coverage:

```bash
pytest --cov=app --cov-report=term-missing
```

Run code quality checks:

```bash
ruff check .
git diff --check
```

## Latest Verified Test Results

- Tests passed: 68
- Code coverage: 98%
- Ruff: Passed
- Git diff check: Passed

Three dependency deprecation warnings were reported. They did not cause test failures.

## Future Improvements

- Automated GitHub Pull Request review comments
- Code quality scoring
- Background task processing with Celery and Redis
- Docker-based deployment
- CI/CD pipeline
- Expanded monitoring and logging

## Author

**Alka Singh**

GitHub: https://github.com/alkasingh49

Project: https://github.com/alkasingh49/ai-code-review-assistant
