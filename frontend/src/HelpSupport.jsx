import { API_ORIGIN } from "./services/api";

import {
  BookOpen, Code2, ShieldCheck, GitPullRequest,
  Server, KeyRound, CircleHelp, ExternalLink, Copy
} from "lucide-react";

const endpoints = [
  ["POST", "/api/v1/code-reviews/", "Analyze Python code using AST rules"],
  ["POST", "/api/v1/code-reviews/security", "Scan code for security issues using Bandit"],
  ["POST", "/api/v1/code-reviews/diff", "Analyze Git diff changes"],
  ["POST", "/api/v1/code-reviews/explain", "Generate AI explanations for findings"],
  ["POST", "/api/v1/code-reviews/github", "Review a GitHub pull request"],
  ["GET", "/api/v1/users/me", "Get authenticated account details"],
];

function HelpSupport() {
  const copyEndpoint = (path) => {
    navigator.clipboard.writeText(`${API_ORIGIN}${path}`);
  };

  return (
    <div className="page-content help-page">
      <section className="welcome-row">
        <div>
          <div className="eyebrow"><CircleHelp size={15}/> HELP CENTER</div>
          <h2>Help & Support</h2>
          <p>Everything you need to understand and use ReviewIQ.</p>
        </div>
      </section>

      <section className="help-hero panel">
        <div className="help-hero-icon"><BookOpen size={27}/></div>
        <div>
          <span className="beta-tag">REVIEWIQ DOCUMENTATION</span>
          <h2>Your code quality workspace.</h2>
          <p>Analyze Python code, detect security issues, inspect GitHub pull requests and understand code quality from one place.</p>
        </div>
      </section>

      <section className="help-feature-grid">
        <article className="panel help-feature">
          <Code2 size={23}/>
          <h3>Code Explorer</h3>
          <p>Submit Python code to detect structural issues and code quality problems using AST analysis.</p>
        </article>
        <article className="panel help-feature">
          <ShieldCheck size={23}/>
          <h3>Security Analysis</h3>
          <p>Scan Python source code with Bandit and review security findings, severity and line numbers.</p>
        </article>
        <article className="panel help-feature">
          <GitPullRequest size={23}/>
          <h3>GitHub PR Review</h3>
          <p>Enter a repository owner, repository name and pull request number to analyze changes.</p>
        </article>
      </section>

      <section className="panel help-api-panel">
        <div className="panel-heading">
          <div>
            <div className="panel-title-icon"><Server size={18}/></div>
            <div><h3>API Reference</h3><p>Available backend endpoints</p></div>
          </div>
          <span className="beta-tag">FASTAPI</span>
        </div>
        <div className="help-endpoints">
          {endpoints.map(([method, path, description]) => (
            <div className="help-endpoint" key={path}>
              <div className="help-endpoint-main">
                <span className={`method-tag ${method.toLowerCase()}`}>{method}</span>
                <code>{path}</code>
                <p>{description}</p>
              </div>
              <button title="Copy endpoint URL" onClick={() => copyEndpoint(path)}>
                <Copy size={15}/>
              </button>
            </div>
          ))}
        </div>
        <a className="help-docs-link" href={`${API_ORIGIN}/docs`} target="_blank" rel="noreferrer">
          Open interactive API documentation <ExternalLink size={15}/>
        </a>
      </section>

      <section className="panel help-troubleshooting">
        <div className="panel-heading">
          <div>
            <div className="panel-title-icon"><KeyRound size={18}/></div>
            <div><h3>Quick troubleshooting</h3><p>Common issues and solutions</p></div>
          </div>
        </div>
        <div className="help-faq">
          <div><strong>401 — Unauthorized</strong><p>Your session may have expired. Log out and sign in again.</p></div>
          <div><strong>Network or connection error</strong><p>Ensure the FastAPI backend is running on port 8000.</p></div>
          <div><strong>GitHub PR review failed</strong><p>Verify the repository owner, repository name and pull request number. Check repository access.</p></div>
          <div><strong>No findings returned</strong><p>The analyzer did not detect matching issues in the submitted code. This does not guarantee the code is error-free.</p></div>
        </div>
      </section>

      <section className="help-footer">
        <strong>ReviewIQ</strong>
        <span>AI Code Review Assistant · Built for better code quality.</span>
      </section>
    </div>
  );
}

export default HelpSupport;
