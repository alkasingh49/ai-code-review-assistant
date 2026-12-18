import { useState } from "react";
import { Code2, Search, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { reviewPythonCode } from "./services/reviews";

function CodeExplorer() {
  const [sourceCode, setSourceCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!sourceCode.trim()) {
      setError("Please enter Python code before analyzing.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await reviewPythonCode(sourceCode);
      setResult(data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Code analysis failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">
            <Code2 size={15} /> CODE INTELLIGENCE
          </div>
          <h2>Code Explorer</h2>
          <p>Analyze Python code and discover quality issues using AST analysis.</p>
        </div>
      </section>

      <section className="panel security-panel">
        <div className="panel-heading">
          <div>
            <div className="panel-title-icon"><Code2 size={18} /></div>
            <div>
              <h3>Python code analyzer</h3>
              <p>Paste your source code to inspect its structure and quality.</p>
            </div>
          </div>
          <span className="beta-tag">AST ENGINE</span>
        </div>

        <label className="field-label" htmlFor="explorer-code">
          Python source code
        </label>

        <textarea
          id="explorer-code"
          className="security-code-input"
          value={sourceCode}
          onChange={(event) => setSourceCode(event.target.value)}
          placeholder={"def calculate_total(items):\n    return sum(items)"}
          spellCheck="false"
        />

        <button
          className="review-button"
          onClick={handleAnalyze}
          disabled={loading}
        >
          {loading ? <Loader2 size={17} /> : <Search size={17} />}
          {loading ? "Analyzing..." : "Analyze Python Code"}
        </button>

        {error && <p className="review-error" role="alert">{error}</p>}
      </section>

      {result && (
        <section className="panel security-results">
          <div className="panel-heading">
            <div>
              <h3>Code analysis results</h3>
              <p>Actual findings returned by the Python AST analyzer.</p>
            </div>
            <strong>{result.total_findings} findings</strong>
          </div>

          {result.findings.length === 0 ? (
            <div className="activity-empty">
              <CheckCircle2 size={30} />
              <strong>No code quality findings detected</strong>
              <p>The analyzer did not report any issues in the submitted code.</p>
            </div>
          ) : (
            result.findings.map((finding, index) => (
              <article
                className="security-finding"
                key={`${finding.rule}-${index}`}
              >
                <div>
                  <AlertTriangle size={17} />
                  <strong>{finding.rule}</strong>
                  <span className={`severity-pill ${(finding.severity || "low").toLowerCase()}`}>
                    {finding.severity}
                  </span>
                </div>
                <p>{finding.message}</p>
                <small>Line: {finding.line ?? "Not specified"}</small>
              </article>
            ))
          )}
        </section>
      )}
    </div>
  );
}

export default CodeExplorer;
