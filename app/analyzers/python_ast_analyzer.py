import ast


def analyze_python_code(source_code: str) -> list[dict]:
    findings = []

    try:
        tree = ast.parse(source_code)
    except SyntaxError as exc:
        return [
            {
                "rule": "syntax-error",
                "severity": "critical",
                "message": exc.msg,
                "line": exc.lineno,
            }
        ]

    imported_names = {}

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                name = alias.asname or alias.name.split(".")[0]
                imported_names[name] = node.lineno

        elif isinstance(node, ast.ImportFrom):
            for alias in node.names:
                if alias.name != "*":
                    name = alias.asname or alias.name
                    imported_names[name] = node.lineno

    used_names = {
        node.id
        for node in ast.walk(tree)
        if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Load)
    }

    for name, line in imported_names.items():
        if name not in used_names:
            findings.append({
                "rule": "unused-import",
                "severity": "low",
                "message": f"Imported name '{name}' is never used.",
                "line": line,
            })

    for node in ast.walk(tree):
        if (
            isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
            and not ast.get_docstring(node)
        ):
                findings.append({
                    "rule": "missing-docstring",
                    "severity": "low",
                    "message": f"Function '{node.name}' has no docstring.",
                    "line": node.lineno,
                })

        if (
            isinstance(node, ast.ExceptHandler)
            and isinstance(node.type, ast.Name)
            and node.type.id == "Exception"
        ):
            findings.append({
                "rule": "broad-exception",
                "severity": "medium",
                "message": "Avoid catching Exception broadly.",
                "line": node.lineno,
            })

    return findings
