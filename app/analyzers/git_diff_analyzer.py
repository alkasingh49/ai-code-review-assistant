import re

HUNK_PATTERN = re.compile(
    r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@"
)


def parse_git_diff(diff_text: str) -> list[dict]:
    """Parse unified Git diff and extract added and deleted lines."""
    files = []
    current_file = None
    old_line = 0
    new_line = 0
    inside_hunk = False

    for line in diff_text.splitlines():
        if line.startswith("diff --git "):
            current_file = None
            inside_hunk = False

        elif line.startswith("+++ "):
            path = line[4:].strip()
            if path == "/dev/null":
                continue
            path = path.removeprefix("b/")
            current_file = {
                "file_path": path,
                "added_lines": [],
                "deleted_lines": [],
            }
            files.append(current_file)

        elif line.startswith("@@ "):
            match = HUNK_PATTERN.match(line)
            if match and current_file is not None:
                old_line = int(match.group(1))
                new_line = int(match.group(3))
                inside_hunk = True

        elif inside_hunk and current_file is not None:
            if line.startswith("\\ No newline"):
                continue
            if line.startswith("+"):
                current_file["added_lines"].append({
                    "line_number": new_line,
                    "content": line[1:],
                })
                new_line += 1
            elif line.startswith("-"):
                current_file["deleted_lines"].append({
                    "line_number": old_line,
                    "content": line[1:],
                })
                old_line += 1
            elif line.startswith(" "):
                old_line += 1
                new_line += 1
            else:
                inside_hunk = False

    return [
        item for item in files
        if item["added_lines"] or item["deleted_lines"]
    ]
