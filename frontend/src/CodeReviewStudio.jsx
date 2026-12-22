import { useState } from "react";
import {
  Code2, Play, Loader2, ShieldCheck, AlertTriangle,
  CheckCircle2, Sparkles, Bug, RotateCcw, FileDown
} from "lucide-react";
import {
  reviewPythonCode,
  reviewCodeSecurity,
  explainCodeFindings,
  fixCodeFinding,
} from "./services/reviews";

const starterCode = `def calculate_total(items):
    result = 0
    for item in items:
        result = result + item
    return result

def unused_function():
    pass`;

function CodeReviewStudio({ onReviewComplete }) {
  const [code, setCode] = useState(starterCode);
  const [filename, setFilename] = useState("main.py");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [batchError, setBatchError] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [fixLoading, setFixLoading] = useState(false);
  const [fixError, setFixError] = useState("");
  const [fixResult, setFixResult] = useState(null);

  const handleFileSelection = async (event) => {
    const files = Array.from(event.target.files || []);

    setBatchError("");
    setAiError("");
    setFixError("");
    setFixResult(null);

    if (files.length > 10) {
      setBatchError("You can select a maximum of 10 Python files.");
      event.target.value = "";
      return;
    }

    const invalidFile = files.find(
      (file) => !file.name.toLowerCase().endsWith(".py")
    );

    if (invalidFile) {
      setBatchError("Only Python (.py) files are supported.");
      event.target.value = "";
      return;
    }

    try {
      const loadedFiles = await Promise.all(
        files.map(async (file) => {
          if (file.size > 50000) {
            throw new Error(`${file.name} exceeds the 50,000 character limit.`);
          }

          const source = await file.text();

          if (source.length > 50000) {
            throw new Error(`${file.name} exceeds the 50,000 character limit.`);
          }

          if (!source.trim()) {
            throw new Error(`${file.name} is empty.`);
          }

          return { filename: file.name, code: source };
        })
      );

      setSelectedFiles(loadedFiles);
      setBatchError("");
      setResult(null);
      setFixResult(null);
    } catch (err) {
      setSelectedFiles([]);
      setBatchError(err.message || "Unable to read selected files.");
    }

    event.target.value = "";
  };

  const analyzeCode = async () => {
    if (!code.trim()) {
      setError("Please enter Python code first.");
      return;
    }

    if (code.length > 50000) {
      setError("Code must not exceed 50,000 characters.");
      return;
    }

    setLoading(true);
    setBatchError("");
    setAiError("");
    setResult(null);
    onReviewComplete?.(null);

    try {
      const [astResponse, securityResponse] = await Promise.all([
        reviewPythonCode(code),
        reviewCodeSecurity(code),
      ]);

      const astFindings = (astResponse.findings || []).map((item) => ({
        rule_id: item.rule,
        severity: item.severity || "LOW",
        message: item.message,
        line: item.line,
        confidence: "MEDIUM",
        cwe: {},
        source: "AST Analyzer",
      }));

      const securityFindings = (securityResponse.findings || []).map((item) => ({
        rule_id: item.rule_id,
        severity: item.severity || "LOW",
        message: item.message,
        line: item.line,
        confidence: item.confidence,
        cwe: item.cwe || {},
        source: "Bandit Security",
      }));

      const findings = [...astFindings, ...securityFindings];

      const completedResult = {
        findings,
        astCount: astFindings.length,
        securityCount: securityFindings.length,
        filename: filename.trim() || "main.py",
      };

      setResult(completedResult);
      onReviewComplete?.(completedResult);

      if (findings.length > 0) {
        setAiLoading(true);
        try {
          const explanationData = await explainCodeFindings(findings);
          setResult((previous) => ({
            ...previous,
            explanations: explanationData.explanations || [],
          }));
        } catch (aiErr) {
          const aiMessage = aiErr.response?.data?.detail;
          setAiError(
            typeof aiMessage === "string" && aiMessage.includes("OPENAI_API_KEY")
              ? "AI explanations are not configured on the backend. Code analysis is complete; configure the server API key to enable this feature."
              : aiMessage || "AI explanations are currently unavailable. Analysis results are still available."
          );
        } finally {
          setAiLoading(false);
        }
      } else {
        setResult((previous) => ({ ...previous, explanations: [] }));
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Code review failed. Check your backend connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const analyzeMultipleFiles = async (filesToAnalyze = selectedFiles) => {
    if (!filesToAnalyze.length) {
      setBatchError("Please select Python files first.");
      return;
    }

    setLoading(true);
    setError("");
    setAiError("");
    setResult(null);
    setFixResult(null);
    onReviewComplete?.(null);

    try {
      const fileResults = [];
      const allFindings = [];

      for (const file of filesToAnalyze) {
        const [astResponse, securityResponse] = await Promise.all([
          reviewPythonCode(file.code),
          reviewCodeSecurity(file.code),
        ]);

        const astFindings = (astResponse.findings || []).map((item) => ({
          rule_id: item.rule,
          severity: item.severity || "LOW",
          message: item.message,
          line: item.line,
          confidence: "MEDIUM",
          cwe: {},
          source: "AST Analyzer",
          filename: file.filename,
        }));

        const securityFindings = (securityResponse.findings || []).map((item) => ({
          rule_id: item.rule_id,
          severity: item.severity || "LOW",
          message: item.message,
          line: item.line,
          confidence: item.confidence,
          cwe: item.cwe || {},
          source: "Bandit Security",
          filename: file.filename,
        }));

        const findings = [...astFindings, ...securityFindings];
        allFindings.push(...findings);

        fileResults.push({
          filename: file.filename,
          findings,
          astCount: astFindings.length,
          securityCount: securityFindings.length,
        });
      }

      const completedResult = {
        findings: allFindings,
        files: fileResults,
        astCount: fileResults.reduce((total, file) => total + file.astCount, 0),
        securityCount: fileResults.reduce((total, file) => total + file.securityCount, 0),
        fileCount: filesToAnalyze.length,
      };

      setResult(completedResult);
      onReviewComplete?.(completedResult);

      if (allFindings.length > 0) {
        setAiLoading(true);
        try {
          const explanationData = await explainCodeFindings(allFindings.slice(0, 100));
          setResult((previous) => ({
            ...previous,
            explanations: explanationData.explanations || [],
          }));
        } catch (aiErr) {
          const aiMessage = aiErr.response?.data?.detail;
          setAiError(
            typeof aiMessage === "string" && aiMessage.includes("OPENAI_API_KEY")
              ? "AI explanations are not configured on the backend. Static analysis is complete."
              : aiMessage || "AI explanations are unavailable. Static analysis results are still available."
          );
        } finally {
          setAiLoading(false);
        }
      }
    } catch (err) {
      setBatchError(
        err.response?.data?.detail ||
        err.message ||
        "Multi-file review failed. Check your backend connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const generateFix = async (finding, index) => {
    setFixLoading(true);
    setFixError("");
    setFixResult(null);

    try {
      const targetFile = finding.filename
        ? selectedFiles.find((file) => file.filename === finding.filename)
        : null;

      if (finding.filename && !targetFile) {
        throw new Error("Could not locate the original file for this finding. Please select the files again.");
      }

      const sourceCode = targetFile?.code ?? code;

      const response = await fixCodeFinding(sourceCode, {
        rule_id: finding.rule_id,
        severity: finding.severity,
        message: finding.message,
        line: finding.line,
        source: finding.source,
      });

      setFixResult({
        findingIndex: index,
        filename: finding.filename || null,
        original_code: sourceCode,
        suggested_code: response.suggested_code,
        explanation: response.explanation,
        sql_suggestion: response.sql_suggestion || null,
        credential_suggestion: response.credential_suggestion || null,
        security_suggestion: response.security_suggestion || null,
        requires_manual_review: response.requires_manual_review || false,
      });
    } catch (err) {
      const detail = err.response?.data?.detail;
      setFixError(
        detail || err.message || "Could not generate a code fix. Your original code is unchanged."
      );
    } finally {
      setFixLoading(false);
    }
  };

  const applySuggestedFix = () => {
    if (!fixResult) return;

    setError("");
    setAiError("");

    if (fixResult.filename) {
      const targetExists = selectedFiles.some(
        (file) => file.filename === fixResult.filename
      );

      if (!targetExists) {
        setFixError("Original file not found. Please select the files again.");
        return;
      }

      const updatedFiles = selectedFiles.map((file) =>
        file.filename === fixResult.filename
          ? { ...file, code: fixResult.suggested_code }
          : file
      );

      setSelectedFiles(updatedFiles);
      setResult(null);
      setFixResult(null);
      setFixError("");

      // Analyze the updated files directly, without relying on asynchronous state.
      analyzeMultipleFiles(updatedFiles);
      return;
    } else {
      setCode(fixResult.suggested_code);
      setResult(null);
    }

    setFixResult(null);
    setFixError("");
  };

  const resetReview = () => {
    setCode(starterCode);
    setFilename("main.py");
    setResult(null);
    setError("");
    setBatchError("");
    setAiError("");
    setFixError("");
    setFixResult(null);
    setSelectedFiles([]);
    onReviewComplete?.(null);
  };

  const getSeverityClass = (severity) =>
    (severity || "low").toLowerCase();

  return (
    <div className="page-content code-studio">
      <section className="welcome-row">
        <div>
          <div className="eyebrow"><Sparkles size={15}/> INTELLIGENT CODE ANALYSIS</div>
          <h2>Code Review Studio</h2>
          <p>Analyze code quality and security with AI-powered explanations.</p>
        </div>
        <span className="beta-tag">MULTI-ENGINE REVIEW</span>
      </section>

      <section className="studio-engine-row">
        <div className="studio-engine">
          <Code2 size={19}/>
          <div><strong>AST Analyzer</strong><span>Code quality</span></div>
        </div>
        <div className="studio-engine">
          <ShieldCheck size={19}/>
          <div><strong>Bandit Scanner</strong><span>Security analysis</span></div>
        </div>
        <div className="studio-engine">
          <Sparkles size={19}/>
          <div><strong>AI Explainer</strong><span>Actionable guidance</span></div>
        </div>
      </section>

      <section className="panel studio-editor-panel multi-file-panel">
        <div className="panel-heading">
          <div>
            <div className="panel-title-icon"><Code2 size={18}/></div>
            <div>
              <h3>Multi-file Python Review</h3>
              <p>Upload up to 10 Python files for combined code quality and security analysis.</p>
            </div>
          </div>
          <span className="beta-tag">BATCH REVIEW</span>
        </div>

        <div className="multi-file-upload">
          <input
            type="file"
            accept=".py,text/x-python"
            multiple
            onChange={handleFileSelection}
            disabled={loading}
            aria-label="Select Python files"
          />
          <span>Maximum 10 files · 50,000 characters per file</span>
        </div>

        {selectedFiles.length > 0 && (
          <div className="multi-file-list">
            <strong>{selectedFiles.length} file(s) selected</strong>
            {selectedFiles.map((file) => (
              <div key={file.filename}>
                <Code2 size={14}/>
                <span>{file.filename}</span>
                <span>{file.code.length.toLocaleString()} characters</span>
              </div>
            ))}
          </div>
        )}

        <div className="studio-actions">
          <button
            className="review-button"
            onClick={() => analyzeMultipleFiles()}
            disabled={loading || selectedFiles.length === 0}
          >
            {loading ? <Loader2 className="studio-spin" size={17}/> : <Play size={17}/>}
            {loading ? "Analyzing files..." : "Review Selected Files"}
          </button>
        </div>

        {batchError && <p className="review-error" role="alert">{batchError}</p>}
      </section>

      <section className="panel studio-editor-panel">
        <div className="panel-heading">
          <div>
            <div className="panel-title-icon"><Code2 size={18}/></div>
            <div><h3>Python source editor</h3><p>Paste or edit the code you want to review.</p></div>
          </div>
          <span className="beta-tag">PYTHON</span>
        </div>

        <div className="studio-editor-toolbar">
          <span>
            <i/>
            <input
              className="studio-filename-input"
              value={filename}
              onChange={(event) => setFilename(event.target.value)}
              placeholder="example.py"
              aria-label="Python filename"
            />
          </span>
          <span>{code.length.toLocaleString()} / 50,000 characters</span>
        </div>

        <textarea
          className="security-code-input studio-code-input"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="Paste your Python code here..."
          spellCheck="false"
          aria-label="Python source code"
        />

        <div className="studio-actions">
          <button className="review-button" onClick={analyzeCode} disabled={loading}>
            {loading ? <Loader2 className="studio-spin" size={17}/> : <Play size={17}/>}
            {loading ? "Analyzing code..." : "Run Complete Code Review"}
          </button>
          <button className="studio-reset" onClick={resetReview} disabled={loading}>
            <RotateCcw size={15}/> Reset
          </button>
        </div>

        {error && <p className="review-error" role="alert">{error}</p>}
      </section>

      {result && (
        <>
          <section className="studio-stats">
            <article className="panel">
              <span>Total findings</span>
              <strong>{result.findings.length}</strong>
            </article>
            <article className="panel">
              <span>Code quality</span>
              <strong>{result.astCount}</strong>
            </article>
            <article className="panel">
              <span>Security issues</span>
              <strong>{result.securityCount}</strong>
            </article>
          </section>

          <section className="panel studio-results">
            <div className="panel-heading">
              <div>
                <div className="panel-title-icon"><Bug size={18}/></div>
                <div><h3>Review findings</h3><p>Results from the actual AST and Bandit analyzers.</p></div>
              </div>
              <div className="studio-report-actions">
                <span className="beta-tag">{result.findings.length} FOUND</span>
                <button className="studio-export-button" onClick={() => window.print()}>
                  <FileDown size={15}/> Export PDF
                </button>
              </div>
            </div>

            {result.findings.length === 0 ? (
              <div className="activity-empty">
                <CheckCircle2 size={30}/>
                <strong>No findings detected</strong>
                <p>Neither analyzer reported matching issues in this code.</p>
              </div>
            ) : result.findings.map((finding, index) => {
              const explanation = result.explanations?.find(
                (item) => item.rule_id === finding.rule_id
              );

              return (
                <article className="studio-finding" key={`${finding.source}-${finding.rule_id}-${index}`}>
                  <div className="studio-finding-heading">
                    <div>
                      <AlertTriangle size={17}/>
                      <strong>{finding.rule_id}</strong>
                    </div>
                    <span className={`severity-pill ${getSeverityClass(finding.severity)}`}>
                      {finding.severity}
                    </span>
                  </div>
                  <p>{finding.message}</p>
                  <div className="studio-finding-meta">
                    <span>{finding.source}</span>
                    {finding.filename && <span>File: {finding.filename}</span>}
                    <span>Line {finding.line ?? "N/A"}</span>
                    {finding.confidence && <span>Confidence: {finding.confidence}</span>}
                  </div>

                  <button
                    className="studio-fix-button"
                    onClick={() => generateFix(finding, index)}
                    disabled={fixLoading}
                  >
                    {fixLoading ? <Loader2 className="studio-spin" size={15}/> : <Sparkles size={15}/>}
                    {fixLoading ? "Generating suggestion..." : "Generate Auto-Fix"}
                  </button>

                  {fixResult?.findingIndex === index && (
                    <div className="studio-fix-comparison">
                      <div className="studio-ai-explanation">
                        <div><Sparkles size={15}/> Suggested improvement</div>
                        <p>{fixResult.explanation}</p>
                      </div>
                      {fixResult.sql_suggestion && (
                        <div className="studio-ai-explanation">
                          <div><ShieldCheck size={15}/> SQL Security Remediation</div>
                          {fixResult.requires_manual_review && (
                            <p><strong>Manual review required:</strong> Original code has not been modified.</p>
                          )}
                          <p>{fixResult.sql_suggestion}</p>
                        </div>
                      )}

                      {fixResult.credential_suggestion && (
                        <div className="studio-ai-explanation">
                          <div><ShieldCheck size={15}/> Credential Security Remediation</div>
                          <p><strong>Manual review required:</strong> Original code has not been modified.</p>
                          <p>{fixResult.credential_suggestion}</p>
                        </div>
                      )}

                      {fixResult.security_suggestion && (
                        <div className="studio-ai-explanation">
                          <div><ShieldCheck size={15}/> Security Remediation</div>
                          <p><strong>Manual review required:</strong> Original code has not been modified.</p>
                          <p>{fixResult.security_suggestion}</p>
                        </div>
                      )}

                      {!fixResult.requires_manual_review && (
                        <>
                          <div className="studio-comparison-grid">
                            <div>
                              <strong>Original code</strong>
                              <pre>{fixResult.original_code}</pre>
                            </div>
                            <div>
                              <strong>Suggested code</strong>
                              <pre>{fixResult.suggested_code}</pre>
                            </div>
                          </div>
                          <button className="studio-apply-button" onClick={applySuggestedFix}>
                            <CheckCircle2 size={15}/> {fixResult.filename ? `Apply Fix to ${fixResult.filename}` : "Apply Fix"}
                          </button>
                        </>
                      )}
                      <button className="studio-reset" onClick={() => setFixResult(null)}>
                        Reject suggestion
                      </button>
                    </div>
                  )}

                  {explanation && (
                    <div className="studio-ai-explanation">
                      <div><Sparkles size={15}/> AI Explanation</div>
                      <p>{explanation.explanation}</p>
                      <strong>Risk</strong>
                      <p>{explanation.risk}</p>
                      <strong>Suggested improvement</strong>
                      <p>{explanation.suggestion}</p>
                    </div>
                  )}
                </article>
              );
            })}

            {aiLoading && (
              <p className="studio-ai-status"><Loader2 className="studio-spin" size={16}/> Generating AI explanations...</p>
            )}
            {aiError && <p className="review-error">{aiError}</p>}
            {fixError && <p className="review-error">{fixError}</p>}
          </section>
        </>
      )}
    </div>
  );
}

export default CodeReviewStudio;
