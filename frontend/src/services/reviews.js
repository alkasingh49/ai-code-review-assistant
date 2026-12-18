
import api from "./api";

export const reviewGitHubPR = async (owner, repo, pull_number) => {
  const response = await api.post("/code-reviews/github", {
    owner,
    repo,
    pull_number: Number(pull_number),
  });

  return response.data;
};

export const reviewCodeSecurity = async (source_code) => {
  const response = await api.post("/code-reviews/security", {
    source_code,
  });

  return response.data;
};

export const reviewPythonCode = async (source_code) => {
  const response = await api.post("/code-reviews/", {
    source_code,
  });

  return response.data;
};

export const explainCodeFindings = async (findings) => {
  const response = await api.post("/code-reviews/explain", {
    findings: findings.slice(0, 100),
  });
  return response.data;
};


export const fixCodeFinding = async (source_code, finding) => {
  const response = await api.post("/code-reviews/fix", {
    source_code,
    finding,
  });
  return response.data;
};
