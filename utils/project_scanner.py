import os

IGNORE = {"node_modules", ".git", "dist", "build", ".vite", "__pycache__", ".agents", ".agent"}
ALLOWED_EXTENSIONS = {".tsx", ".ts", ".css", ".scss", ".json"}

def scan_project(root: str, max_depth: int = 5) -> str:
    lines = []

    def _walk(path: str, depth: int, prefix: str):
        if depth > max_depth:
            return
        try:
            entries = sorted(os.scandir(path), key=lambda e: (e.is_file(), e.name))
        except PermissionError:
            return
        for entry in entries:
            if entry.name in IGNORE or entry.name.startswith("."):
                continue
            if entry.is_dir():
                lines.append(f"{prefix}{entry.name}/")
                _walk(entry.path, depth + 1, prefix + "  ")
            elif entry.is_file():
                if os.path.splitext(entry.name)[1] in ALLOWED_EXTENSIONS:
                    lines.append(f"{prefix}{entry.name}")

    _walk(root, 0, "")
    return "\n".join(lines)