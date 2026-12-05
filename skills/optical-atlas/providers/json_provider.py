"""Default JSON directory provider backed by examples/*.json plus in-memory overrides."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from .base import ContentProvider


class JsonDirectoryProvider(ContentProvider):
    """Loads schema-valid context JSON files from one or more local directories."""

    def __init__(self, directories: list[Path], default_id: str = "greek-ethics") -> None:
        super().__init__()
        self.directories = [Path(d).resolve() for d in directories]
        self.default_id = default_id
        self._overrides: dict[str, dict[str, Any]] = {}

    def _scan_files(self) -> dict[str, tuple[Path, dict[str, Any]]]:
        found: dict[str, tuple[Path, dict[str, Any]]] = {}
        for directory in self.directories:
            if not directory.is_dir():
                continue
            for path in sorted(directory.glob("*.json")):
                try:
                    data = json.loads(path.read_text(encoding="utf-8"))
                except (OSError, json.JSONDecodeError):
                    continue
                if isinstance(data, dict) and isinstance(data.get("id"), str):
                    found[data["id"]] = (path, data)
        return found

    def list_contexts(self) -> list[dict[str, Any]]:
        items: dict[str, dict[str, Any]] = {}
        for cid, (_, data) in self._scan_files().items():
            items[cid] = {
                "id": cid,
                "title": data.get("title", cid),
                "edition": data.get("edition", ""),
                "entries": len(data.get("entries", [])),
                "source": "file",
            }
        for cid, data in self._overrides.items():
            items[cid] = {
                "id": cid,
                "title": data.get("title", cid),
                "edition": data.get("edition", ""),
                "entries": len(data.get("entries", [])),
                "source": "memory",
            }
        ordered = list(items.values())
        ordered.sort(key=lambda x: (0 if x["id"] == self.default_id else 1, x["title"].lower()))
        return ordered

    def get_context(self, context_id: str | None = None) -> dict[str, Any]:
        target = context_id or self.default_id
        if target in self._overrides:
            return self._overrides[target]
        files = self._scan_files()
        if target in files:
            return files[target][1]
        if context_id is None and files:
            first_key = next(iter(files))
            return files[first_key][1]
        raise KeyError(f"Unknown context ID: {target!r}")

    def put_context(self, payload: dict[str, Any]) -> dict[str, Any]:
        cid = payload["id"]
        self._overrides[cid] = payload
        return {"id": cid, "title": payload["title"], "entries": len(payload["entries"])}
