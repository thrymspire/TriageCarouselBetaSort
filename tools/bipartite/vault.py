"""Core vault parsing, frontmatter handling, and wikilink extraction."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Iterator

import yaml

# Folder -> (expected graph_partition, expected type)
PARTITION_DIRS: dict[str, tuple[str, str]] = {
    "03_Entities": ("U", "entity"),
    "03_Sources": ("V", "source"),
    "01_Daily": ("V", "source"),
}

IGNORED_EMBED_EXTENSIONS = {
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".svg",
    ".bmp",
    ".pdf",
    ".mp3",
    ".wav",
    ".flac",
    ".mp4",
    ".mov",
    ".mkv",
    ".webm",
    ".csv",
    ".json",
    ".jsonl",
    ".zip",
}

_FRONTMATTER_RE = re.compile(r"\A---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|\Z)", re.DOTALL)
_WIKILINK_RE = re.compile(r"(!?)\[\[([^\]\r\n]+)\]\]")
_HTML_COMMENT_RE = re.compile(r"<!--.*?-->", re.DOTALL)
_FENCE_OPEN_RE = re.compile(r"^[ \t]*(`{3,}|~{3,})")
_INLINE_CODE_RE = re.compile(r"(`+)([^`\r\n]*?)\1")


@dataclass(frozen=True)
class WikiLinkMatch:
    """A parsed [[wikilink]] occurrence with exact body offsets."""

    raw: str
    target: str
    heading: str | None
    alias: str | None
    is_embed: bool
    line_no: int
    body_start: int
    body_end: int
    line_text: str


@dataclass
class VaultNote:
    """In-memory representation of a markdown note inside the vault."""

    path: Path
    rel_path: str
    folder: str
    expected_partition: str | None
    expected_type: str | None
    frontmatter: dict[str, Any] | None
    frontmatter_error: str | None
    body: str
    body_offset: int
    size_bytes: int
    links: list[WikiLinkMatch] = field(default_factory=list)

    @property
    def stem(self) -> str:
        return self.path.stem

    @property
    def title(self) -> str:
        if self.frontmatter and isinstance(self.frontmatter.get("title"), str):
            val = self.frontmatter["title"].strip()
            if val:
                return val
        return self.stem

    @property
    def declared_partition(self) -> str | None:
        if not self.frontmatter:
            return None
        val = self.frontmatter.get("graph_partition")
        return str(val).strip() if val is not None else None

    @property
    def declared_type(self) -> str | None:
        if not self.frontmatter:
            return None
        val = self.frontmatter.get("type")
        return str(val).strip() if val is not None else None

    @property
    def effective_partition(self) -> str | None:
        return self.expected_partition or self.declared_partition

    @property
    def aliases(self) -> list[str]:
        if not self.frontmatter:
            return []
        raw = self.frontmatter.get("aliases")
        if isinstance(raw, list):
            return [str(x).strip() for x in raw if str(x).strip()]
        if isinstance(raw, str) and raw.strip():
            return [raw.strip()]
        return []


def safe_filename(name: str) -> str:
    """Convert an entity/source title into a clean, Obsidian-friendly filename stem."""
    cleaned = re.sub(r'[\\/:*?"<>|#^\[\]]+', " ", name).strip()
    cleaned = re.sub(r"\s+", " ", cleaned)
    return cleaned or "Untitled"


def split_frontmatter(text: str) -> tuple[dict[str, Any] | None, str, int, str | None]:
    """Parse leading YAML frontmatter.

    Returns (frontmatter_dict_or_None, body, body_start_offset, error_message_or_None).
    """
    match = _FRONTMATTER_RE.match(text)
    if not match:
        return None, text, 0, None

    raw_yaml = match.group(1)
    body_offset = match.end()
    body = text[body_offset:]
    try:
        loaded = yaml.safe_load(raw_yaml)
    except yaml.YAMLError as exc:
        return None, body, body_offset, f"Invalid YAML frontmatter: {exc}"

    if loaded is None:
        return {}, body, body_offset, None
    if not isinstance(loaded, dict):
        return None, body, body_offset, "YAML frontmatter must be a mapping"
    return loaded, body, body_offset, None


def render_markdown(frontmatter: dict[str, Any], body: str) -> str:
    """Serialize YAML frontmatter and markdown body cleanly."""
    dumped = yaml.safe_dump(
        frontmatter,
        sort_keys=False,
        allow_unicode=True,
        default_flow_style=False,
    ).rstrip("\n")
    clean_body = body.lstrip("\n")
    if clean_body and not clean_body.endswith("\n"):
        clean_body += "\n"
    return f"---\n{dumped}\n---\n\n{clean_body}"


def _compute_masked_ranges(body: str) -> list[tuple[int, int]]:
    """Return character ranges inside HTML comments, fenced code blocks, or inline code."""
    masked: list[tuple[int, int]] = []

    for m in _HTML_COMMENT_RE.finditer(body):
        masked.append((m.start(), m.end()))

    in_fence_char: str | None = None
    in_fence_len = 0
    fence_start = 0
    offset = 0

    for line in body.splitlines(keepends=True):
        line_len = len(line)
        if in_fence_char is None:
            m_open = _FENCE_OPEN_RE.match(line)
            if m_open:
                token = m_open.group(1)
                in_fence_char = token[0]
                in_fence_len = len(token)
                fence_start = offset
            else:
                for m_code in _INLINE_CODE_RE.finditer(line):
                    masked.append((offset + m_code.start(), offset + m_code.end()))
        else:
            stripped = line.strip()
            if (
                stripped
                and set(stripped) == {in_fence_char}
                and len(stripped) >= in_fence_len
            ):
                masked.append((fence_start, offset + line_len))
                in_fence_char = None
                in_fence_len = 0
        offset += line_len

    if in_fence_char is not None:
        masked.append((fence_start, len(body)))

    return masked


def _is_masked(pos: int, masked_ranges: list[tuple[int, int]]) -> bool:
    return any(start <= pos < end for start, end in masked_ranges)


def iter_wikilinks(body: str, first_body_line: int = 1) -> Iterator[WikiLinkMatch]:
    """Yield all non-code, non-comment [[wikilinks]] from markdown body."""
    masked = _compute_masked_ranges(body)
    lines = body.splitlines(keepends=True)
    line_starts: list[int] = []
    pos = 0
    for line in lines:
        line_starts.append(pos)
        pos += len(line)

    def _line_info(char_offset: int) -> tuple[int, str]:
        # Binary search for line index
        lo, hi = 0, len(line_starts) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if line_starts[mid] <= char_offset:
                lo = mid + 1
            else:
                hi = mid - 1
        idx = max(0, hi)
        return first_body_line + idx, lines[idx].rstrip("\r\n") if lines else ""

    for m in _WIKILINK_RE.finditer(body):
        if _is_masked(m.start(), masked):
            continue

        is_embed = m.group(1) == "!"
        inner = m.group(2).strip()
        if not inner:
            continue

        alias: str | None = None
        if "|" in inner:
            target_part, alias_part = inner.split("|", 1)
            alias = alias_part.strip() or None
        else:
            target_part = inner

        heading: str | None = None
        if "#" in target_part:
            target_clean, heading_part = target_part.split("#", 1)
            heading = heading_part.strip() or None
        else:
            target_clean = target_part

        target_clean = target_clean.strip()
        if not target_clean:
            # Same-note heading link like [[#Section]]
            continue

        # Ignore embedded non-markdown media assets
        suffix = Path(target_clean).suffix.lower()
        if is_embed and suffix in IGNORED_EMBED_EXTENSIONS:
            continue

        line_no, line_text = _line_info(m.start())
        yield WikiLinkMatch(
            raw=m.group(0),
            target=target_clean,
            heading=heading,
            alias=alias,
            is_embed=is_embed,
            line_no=line_no,
            body_start=m.start(),
            body_end=m.end(),
            line_text=line_text,
        )


def load_note(vault_root: Path, md_path: Path) -> VaultNote:
    """Read and parse a single markdown note from disk."""
    raw_text = md_path.read_text(encoding="utf-8")
    rel_path = md_path.relative_to(vault_root).as_posix()
    top_folder = Path(rel_path).parts[0] if len(Path(rel_path).parts) > 1 else ""
    expected_partition, expected_type = PARTITION_DIRS.get(top_folder, (None, None))

    fm, body, body_offset, fm_err = split_frontmatter(raw_text)
    first_body_line = raw_text[:body_offset].count("\n") + 1
    links = list(iter_wikilinks(body, first_body_line=first_body_line))

    return VaultNote(
        path=md_path,
        rel_path=rel_path,
        folder=top_folder,
        expected_partition=expected_partition,
        expected_type=expected_type,
        frontmatter=fm,
        frontmatter_error=fm_err,
        body=body,
        body_offset=body_offset,
        size_bytes=md_path.stat().st_size,
        links=links,
    )


class VaultIndex:
    """Indexed collection of all partitioned notes for link resolution."""

    def __init__(self, vault_root: Path, notes: list[VaultNote]) -> None:
        self.vault_root = vault_root
        self.notes = notes
        self._by_rel_no_ext: dict[str, VaultNote] = {}
        self._by_stem: dict[str, list[VaultNote]] = {}
        self._by_title: dict[str, list[VaultNote]] = {}
        self._by_alias: dict[str, list[VaultNote]] = {}

        for note in notes:
            rel_no_ext = note.rel_path[:-3] if note.rel_path.endswith(".md") else note.rel_path
            self._by_rel_no_ext[rel_no_ext.lower()] = note
            self._by_stem.setdefault(note.stem.lower(), []).append(note)
            self._by_title.setdefault(note.title.lower(), []).append(note)
            for alias in note.aliases:
                self._by_alias.setdefault(alias.lower(), []).append(note)

    @classmethod
    def scan(cls, vault_root: Path) -> "VaultIndex":
        notes: list[VaultNote] = []
        for folder in PARTITION_DIRS:
            folder_path = vault_root / folder
            if not folder_path.exists():
                continue
            for md_file in sorted(folder_path.rglob("*.md")):
                if any(part.startswith(".") for part in md_file.relative_to(vault_root).parts):
                    continue
                notes.append(load_note(vault_root, md_file))
        return cls(vault_root=vault_root, notes=notes)

    def resolve(self, target: str) -> VaultNote | None:
        """Resolve an Obsidian wikilink target string to a VaultNote."""
        norm = target.strip().replace("\\", "/")
        if norm.lower().endswith(".md"):
            norm = norm[:-3]
        key = norm.lower()

        if key in self._by_rel_no_ext:
            return self._by_rel_no_ext[key]

        stem_key = Path(norm).name.lower()
        if stem_key in self._by_stem:
            return self._by_stem[stem_key][0]
        if key in self._by_title:
            return self._by_title[key][0]
        if key in self._by_alias:
            return self._by_alias[key][0]
        return None
