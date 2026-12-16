# AI Code Review Assistant

A Python-based code review platform built with FastAPI. It provides secure user authentication and a REST API for analyzing Python source code using static AST analysis.

The current implementation focuses on secure API access, deterministic code analysis, and automated testing. AI-powered reviews and GitHub integration are planned enhancements.

## Current Features

- User registration with email validation.
- Secure password hashing using Argon2.
- JWT-based authentication and authorization.
- Protected user profile endpoint.
- Protected Python code review API.
- Python AST-based static code analysis.
- Syntax error detection.
- Unused import detection.
- Missing function docstring detection.
- Broad exception handling detection.
- Structured findings with severity and line numbers.
- Source code input validation.
- SQLAlchemy database integration.
- PostgreSQL support and Alembic migrations.
- Environment-based configuration.
- Unit and integration tests.
- Ruff linting.

## Technology Stack

- Python 3.12
- FastAPI
- Pydantic
- Python AST
- PostgreSQL
- SQLAlchemy
- Alembic
- PyJWT
- pwdlib
- Pytest
- Ruff
- Uvicorn

## Project Structure

```text
app/
├── ai/
├── analyzers/
│   └── python_ast_analyzer.py
├── api/
│   └── v1/
│       └── endpoints/
│           ├── auth.py
│           ├── code_reviews.py
│           ├── health.py
│           └── users.py
├── core/
├── db/
│   └── models/
├── integrations/
│   └── github/
├── schemas/
├── services/
├── tasks/
└── utils/
tests/
├── unit/
└── integration/
alembic/
requirements.txt
.env.example
README.md
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Welcome message |
| GET | `/api/v1/health` | Health check |
| POST | `/api/v1/auth/register` | Register user |
| POST | `/api/v1/auth/login` | Login and receive JWT |
| GET | `/api/v1/users/me` | Authenticated profile |
| POST | `/api/v1/code-reviews/` | Analyze Python code |

## Code Review Features

- Python syntax error detection.
- Unused import detection.
- Missing function docstring detection.
- Broad exception handling detection.
- Structured findings with severity and line numbers.

The code review endpoint requires JWT bearer authentication.


## Installation

Prerequisites:
- Python 3.12+
- PostgreSQL

Clone repository:

```bash
git clone https://github.com/alkasingh49/ai-code-review-assistant.git
cd ai-code-review-assistant
```

Create virtual environment:

```bash
python3 -m venv venv
source venv/bin/activate
```

## Environment Configuration

Create a local environment file:

```bash
cp .env.example .env
```

Configure the following variables in `.env`:

| Variable | Description |
|---|---|
| `DB_USER` | PostgreSQL username |
| `DB_PASSWORD` | PostgreSQL password |
| `DB_HOST` | Database host |
| `DB_PORT` | PostgreSQL port |
| `DB_NAME` | Database name |
| `JWT_SECRET_KEY` | Secret key used for JWT signing |
| `OPENAI_API_KEY` | Optional; for future AI integration |
| `GITHUB_TOKEN` | Optional; for future GitHub integration |
| `REDIS_URL` | Redis connection URL |

Never commit your `.env` file or real credentials to Git.


## Install Dependencies

```bash
pip install -r requirements.txt
```

## Database Migration

Make sure PostgreSQL is running and `.env` contains valid database credentials. Apply migrations:

```bash
alembic upgrade head
```

## Run the Application

Start the FastAPI development server:

```bash
uvicorn app.main:app --reload
```

Open the API documentation in your browser:

- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

## Run Tests

Run the complete test suite:

```bash
pytest
```

Run tests with coverage:

```bash
pytest --cov=app --cov-report=term-missing
```

Run Ruff linting:

```bash
ruff check .
```


## Test Results

Latest verified test run:

- **34 tests passed**
- **100% code coverage** (219 statements)
- **Ruff:** All checks passed


## Roadmap

Planned enhancements:

- Git diff analysis.
- Integration with Bandit and other static analysis tools.
- AI-powered code review.
- Code quality scoring.
- Background processing with Celery and Redis.
- GitHub Pull Request integration.
- Docker and CI/CD support.

These features are planned and are not part of the current implementation.

## Author

**Alka Singh**

GitHub: https://github.com/alkasingh49
