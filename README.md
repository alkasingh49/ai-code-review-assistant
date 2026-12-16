# AI Code Review Assistant

An AI-powered code review platform backend built with Python and FastAPI.

The current implementation provides secure user authentication,
JWT-based authorization, PostgreSQL integration, and automated testing.

## Current Features

- User registration with email validation.
- Secure password hashing using Argon2.
- JWT-based login and authentication.
- Protected user profile endpoint.
- SQLAlchemy database integration.
- PostgreSQL support.
- Alembic database migrations.
- Environment-based configuration.
- Unit and integration testing.
- Ruff linting and formatting.

## Technology Stack

- Python 3.12
- FastAPI
- Pydantic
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
├── api/v1/endpoints/
├── core/
├── db/models/
├── schemas/
├── services/
├── ai/
├── analyzers/
├── integrations/github/
└── tasks/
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
| POST | `/api/v1/auth/register` | Register a user |
| POST | `/api/v1/auth/login` | User login |
| GET | `/api/v1/users/me` | Authenticated profile |

## Prerequisites

- Python 3.12+
- PostgreSQL

## Installation

Clone the repository:

```bash
git clone https://github.com/alkasingh49/ai-code-review-assistant.git
cd ai-code-review-assistant

```

Create and activate a virtual environment:

```bash
python3 -m venv venv
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

## Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your PostgreSQL credentials and a secure JWT secret. Never commit `.env` or share secret values.

## Database Migration

Apply database migrations:

```bash
alembic upgrade head
```

## Run the Application

Start the FastAPI development server:

```bash
uvicorn app.main:app --reload
```

API base URL: http://127.0.0.1:8000

Swagger documentation: http://127.0.0.1:8000/docs

ReDoc documentation: http://127.0.0.1:8000/redoc

## Testing

Run all tests:

```bash
pytest -v
```

Run tests with coverage:

```bash
pytest --cov=app --cov-report=term-missing
```

Current test results: 23 tests passing with 100% application line coverage.

## Code Quality

Run Ruff linting:

```bash
ruff check .
```

Format Python files:

```bash
ruff format .
```

## Roadmap

The following features are planned and are not yet implemented:

- Code submission and Git diff parsing.
- Advanced static-analysis integration using Bandit and other analyzers.
- Python AST-based code analysis.
- AI-powered code review.
- Structured review findings and severity classification.
- Code quality scoring.
- Background processing using Celery and Redis.
- GitHub Pull Request integration.
- Docker deployment and CI/CD automation.

## Author

Alka Singh

GitHub: https://github.com/alkasingh49

---

This project is under active development.
