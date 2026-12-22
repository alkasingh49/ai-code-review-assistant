# ReviewIQ — AI-Powered Code Review Assistant

ReviewIQ is a full-stack AI-powered code review platform that helps developers analyze Python code, identify potential security vulnerabilities, understand code quality issues, review GitHub pull requests, and improve code readability.

It combines static code analysis, security scanning, optional AI-powered explanations, and GitHub integration in one dashboard.

## Live Application

- Frontend: https://ai-code-review-assistant-umber-mu.vercel.app
- Backend API: https://reviewiq-backend-0t1w.onrender.com
- API Health: https://reviewiq-backend-0t1w.onrender.com/api/v1/health
- API Documentation: https://reviewiq-backend-0t1w.onrender.com/docs

Note: The backend runs on Render's free instance and may take a short time to wake up after inactivity.


## Application Screenshots

### Dashboard

![ReviewIQ Dashboard](docs/screenshots/dashboard.png)

### Code Review Studio

![ReviewIQ Code Review Studio](docs/screenshots/code-review.png)

### Security Analysis

![ReviewIQ Security Analysis](docs/screenshots/security-analysis.png)


## Features

### 1. Code Review Studio
- Analyze Python source code.
- Detect code-quality issues using AST-based analysis.
- Identify potential security vulnerabilities.
- View findings with severity and explanations.
- Get optional AI-powered code explanations.

### 2. Security Analysis
- Scan Python code using Bandit.
- Identify common security issues.
- Review findings and severity levels.

### 3. GitHub Pull Request Review
- Review GitHub pull requests using repository details and PR number.
- Analyze supported Python files.
- Display review findings.
- Open the original pull request on GitHub.

### 4. AI Code Explanation
- Generate explanations for code and review findings.
- Uses OpenAI when an API key is configured.
- AI functionality is optional.

### 5. Auto-Fix
- Supports conservative offline fixes for missing function docstrings and unused imports.
- Provides manual security-remediation guidance for Bandit findings B105, B110, B404, B603, B607, and B608.
- Security-sensitive findings preserve the original source and require manual review.
- Does not automatically rewrite arbitrary code or guarantee semantic correctness.

### 6. Dashboard
- Overview of review activity and metrics.
- Code Explorer.
- Settings.
- Help and Support.
- Workspace information and navigation.

### 7. Authentication
- User registration and login.
- JWT-based authentication.
- Protected API endpoints.

## Tech Stack

| Category | Technologies |
|---|---|
| Backend | Python, FastAPI |
| Frontend | React, Vite, JavaScript |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Authentication | JWT |
| Code Analysis | Python AST |
| Security Scanning | Bandit |
| AI Integration | OpenAI API |
| GitHub Integration | GitHub API |
| Testing | Pytest |
| Code Quality | Ruff |

## Architecture

```text
ReviewIQ
│
├── Frontend
│   ├── React
│   ├── Vite
│   ├── Dashboard
│   ├── Code Review Studio
│   ├── Security Analysis
│   └── GitHub PR Review
│
├── Backend
│   ├── FastAPI
│   ├── Authentication
│   ├── Code Review APIs
│   ├── AST Analysis
│   ├── Bandit Security Scan
│   ├── AI Code Explanation
│   └── GitHub Integration
│
└── Database
    └── PostgreSQL
```

## Project Structure

```text
ai-code-review-assistant/
│
├── app/
│   ├── ai/
│   ├── api/
│   ├── core/
│   ├── db/
│   ├── integrations/
│   ├── schemas/
│   └── main.py
│
├── alembic/
│   └── versions/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── services/
│       ├── App.jsx
│       ├── Dashboard.jsx
│       ├── CodeReviewStudio.jsx
│       ├── CodeExplorer.jsx
│       ├── SecurityAnalysis.jsx
│       ├── Settings.jsx
│       └── HelpSupport.jsx
│
├── tests/
├── scripts/
├── .env.example
├── requirements.txt
├── alembic.ini
└── README.md
```

## Installation

### Prerequisites

Install the following before running the project:

- Python 3.12+
- Node.js and npm
- PostgreSQL
- Git

Optional integrations:

- OpenAI API key for AI-powered explanations.
- GitHub personal access token for GitHub pull request reviews.

### 1. Clone the Repository

```bash
git clone https://github.com/alkasingh49/ai-code-review-assistant.git

cd ai-code-review-assistant
```

### 2. Create a Python Virtual Environment

```bash
python3 -m venv venv

source venv/bin/activate
```

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create your local environment file:

```bash
cp .env.example .env
```

Update the values in `.env` according to your local setup.

| Variable | Description |
|---|---|
| DB_USER | PostgreSQL username |
| DB_PASSWORD | PostgreSQL password |
| DB_HOST | Database host |
| DB_PORT | PostgreSQL port |
| DB_NAME | Database name |
| REDIS_URL | Redis connection URL required by current configuration |
| JWT_SECRET_KEY | Secret used for JWT signing |
| OPENAI_API_KEY | Optional OpenAI API key |
| OPENAI_MODEL | OpenAI model name |
| GITHUB_TOKEN | GitHub token for PR integration |

Generate a secure JWT secret locally:

```bash
openssl rand -hex 32
```

Use the generated value in your local `.env` file.

**Important:** Never commit `.env`, API keys, database passwords, or JWT secrets to GitHub.

Redis URL is currently required by the application configuration. Application-level Redis caching or queue functionality is not implemented yet.

### 5. Configure PostgreSQL

Create a PostgreSQL user and database.

Open the PostgreSQL shell:

```bash
sudo -u postgres psql
```

Run:

```sql
CREATE USER code_review_user WITH PASSWORD 'change_this_password';

CREATE DATABASE code_review_db OWNER code_review_user;
```

Exit:

```sql
\q
```

Update the PostgreSQL values in your `.env` file to match the user, password, database, host, and port configured on your machine.

Replace the example password with your own local password.

### 6. Run Database Migrations

From the project root:

```bash
alembic upgrade head
```

This applies the existing database migrations, including the users table migration.

### 7. Start the Backend

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 8. Configure and Start the Frontend

Open a second terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create the frontend environment file:

```bash
cp .env.example .env
```

The frontend API URL should point to:

```env
VITE_API_URL=http://127.0.0.1:8000/api/v1
```

Start the frontend:

```bash
npm run dev -- --port 5174
```

Open the local URL displayed by Vite in your terminal. The configured development URL is:

```text
http://localhost:5174
```

## Using ReviewIQ

### Register and Log In
- Open the application in your browser.
- Create an account.
- Log in to access the protected dashboard.

### Code Review Studio
1. Open Code Review.
2. Paste Python source code.
3. Select **Run Complete Code Review**.
4. Review AST-based code-quality findings and Bandit security findings.
5. Use optional AI explanations if an OpenAI API key is configured.

### Security Analysis
1. Open Security Analysis.
2. Paste Python source code.
3. Select **Run Security Scan**.
4. Review the Bandit findings.

### GitHub Pull Request Review
1. Enter the repository owner.
2. Enter the repository name.
3. Enter the pull request number.
4. Select **Run PR Review**.
5. Review analyzed Python files and findings.
6. Select **Open on GitHub** to visit the original pull request.

GitHub authentication requires a configured token.

**Note:** ReviewIQ currently displays pull request analysis results. It does not currently post review comments to GitHub.

### Other Dashboard Sections

- **Overview:** View dashboard metrics and activity.
- **Code Explorer:** Explore code-related functionality.
- **Settings:** Access application settings.
- **Help & Support:** View help information.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/health` | Health check |
| POST | `/api/v1/auth/register` | Register a user |
| POST | `/api/v1/auth/login` | Authenticate a user |
| GET | `/api/v1/users/me` | Get current user |
| POST | `/api/v1/code-reviews/` | Run code review |
| POST | `/api/v1/code-reviews/diff` | Analyze code differences |
| POST | `/api/v1/code-reviews/security` | Run security analysis |
| POST | `/api/v1/code-reviews/explain` | Explain code |
| POST | `/api/v1/code-reviews/github` | Review GitHub pull request |
| POST | `/api/v1/code-reviews/fix` | Apply supported auto-fix |

For interactive API testing, visit:

```text
http://127.0.0.1:8000/docs
```

## Testing

Run backend tests:

```bash
pytest -q
```

Run code quality checks:

```bash
ruff check .
```

Run frontend lint:

```bash
cd frontend
npm run lint
npm run build
```

### Latest Verified Results

| Check | Result |
|---|---|
| Backend test suite | 81 passed, 3 warnings |
| Frontend lint | 0 warnings, 0 errors |
| Frontend production build | Successful |
| Backend health endpoint | HTTP 200 (previously verified) |
| Protected endpoint without authentication | HTTP 401 (previously verified) |
| Live GitHub PR integration | Passed — 1 Python file reviewed, 2 findings detected |
| PR quality detection | Passed — unused import and missing docstring detected |

These are the latest locally verified results; results may differ after code changes.

## Security Considerations

- JWT-based authentication protects relevant endpoints.
- Environment variables are used for sensitive configuration.
- API keys and credentials should never be committed.
- GitHub integration requires a configured token.
- Code analysis should be treated as assistance, not a replacement for manual review.
- Auto-fix functionality is intentionally limited.

## Current Limitations

- AI explanations require an OpenAI API key.
- GitHub PR review requires a valid GitHub token.
- GitHub PR analysis currently displays findings but does not publish review comments.
- Offline automatic fixes are limited to supported missing-docstring and unused-import findings.
- Security remediation guidance is advisory and requires manual review; it does not automatically rewrite security-sensitive code.
- Redis is present in configuration but application-level Redis functionality is not implemented.
- The current analysis focuses on Python source code.

## Future Improvements

- Add GitHub pull request review comments.
- Expand safe auto-fix capabilities.
- Add more programming language support.
- Implement Redis-based caching and background jobs.
- Add deeper automated evaluation of AI-generated explanations.
- Improve monitoring and performance analytics.
- Add deployment and CI/CD automation.

## Author

**Alka Singh**

Python Backend Developer | AI/GenAI Developer

- GitHub: https://github.com/alkasingh49
- Project: https://github.com/alkasingh49/ai-code-review-assistant

---

If you find this project useful, feel free to explore the repository and share feedback.