import { useState } from "react";
import { Shield, ShieldCheck, AlertTriangle, Loader2 } from "lucide-react";
import { reviewCodeSecurity } from "./services/reviews";

function SecurityAnalysis() {
  const [sourceCode, setSourceCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleScan = async () => {
    if (!sourceCode.trim()) {
      setError("Please enter Python code before scanning.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await reviewCodeSecurity(sourceCode);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Security scan failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow"><Shield size={15} /> SECURITY CENTER</div>
          <h2>Security Analysis</h2>
          <p>Scan Python source code for security vulnerabilities using Bandit.</p>
        </div>
      </section>

      <section className="panel security-panel">
        <div className="panel-heading">
          <div>
            <div className="panel-title-icon"><ShieldCheck size={18} /></div>
            <div>
              <h3>Python security scanner</h3>
              <p>Enter source code to identify potential security issues.</p>
            </div>
          </div>
          <span className="beta-tag">BANDIT ENGINE</span>
        </div>

        <label className="field-label" htmlFor="security-code">Python source code</label>
        <textarea
          id="security-code"
          className="security-code-input"
          value={sourceCode}
          onChange={(event) => setSourceCode(event.target.value)}
          placeholder={"import os\n\n# Paste your Python code here"}
          spellCheck="false"
        />

        <button className="review-button" onClick={handleScan} disabled={loading}>
          {loading ? <Loader2 size={17} /> : <Shield size={17} />}
          {loading ? "Scanning..." : "Run Security Scan"}
        </button>

        {error && <p className="review-error" role="alert">{error}</p>}
      </section>

      {result && (
        <section className="panel security-results">
          <div className="panel-heading">
            <div>
              <h3>Security scan results</h3>
              <p>Actual findings returned by the Bandit analyzer.</p>
            </div>
            <strong>{result.total_findings} findings</strong>
          </div>

          {result.findings.length === 0 ? (
            <div className="activity-empty">
              <ShieldCheck size={30} />
              <strong>No security findings detected</strong>
              <p>Bandit did not report any issues in the submitted code.</p>
            </div>
          ) : (
            result.findings.map((finding, index) => (
              <article className="security-finding" key={`${finding.rule_id}-${index}`}>
                <div>
                  <AlertTriangle size={17} />
                  <strong>{finding.rule_id}</strong>
                  <span className={`severity-pill ${finding.severity.toLowerCase()}`}>
                    {finding.severity}
                  </span>
                </div>
                <p>{finding.message}</p>
                <small>
                  Line: {finding.line ?? "Not specified"} · Confidence: {finding.confidence}
                </small>
              </article>
            ))
          )}
        </section>
      )}
    </div>
  );
}

export default SecurityAnalysis;
