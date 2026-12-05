"""Lightweight universal file classification and presentation metadata extractors."""

from __future__ import annotations

import csv
import json
import mimetypes
import re
import xml.etree.ElementTree as ET
import zipfile
from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path
from typing import Any

# Register modern web/photo/media MIME types that older OS mime.types may miss
for _ext, _mime in [
    (".webp", "image/webp"),
    (".avif", "image/avif"),
    (".heic", "image/heic"),
    (".heif", "image/heif"),
    (".svg", "image/svg+xml"),
    (".md", "text/markdown"),
    (".jsonl", "application/x-ndjson"),
    (".yaml", "application/yaml"),
    (".yml", "application/yaml"),
    (".toml", "application/toml"),
    (".mhtml", "multipart/related"),
    (".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
    (".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
    (".pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation"),
]:
    mimetypes.add_type(_mime, _ext)


MEDIA_CLASS_MAP: dict[str, tuple[str, str, str]] = {
    # ext -> (media_class, source_kind, default_collection_entity)
    ".pdf": ("pdf", "pdf", "Collection - PDF Documents"),
    # Photos / Images
    ".jpg": ("photo", "photo", "Collection - Visual Media"),
    ".jpeg": ("photo", "photo", "Collection - Visual Media"),
    ".png": ("photo", "photo", "Collection - Visual Media"),
    ".webp": ("photo", "photo", "Collection - Visual Media"),
    ".gif": ("photo", "photo", "Collection - Visual Media"),
    ".bmp": ("photo", "photo", "Collection - Visual Media"),
    ".tif": ("photo", "photo", "Collection - Visual Media"),
    ".tiff": ("photo", "photo", "Collection - Visual Media"),
    ".svg": ("photo", "photo", "Collection - Visual Media"),
    ".avif": ("photo", "photo", "Collection - Visual Media"),
    ".heic": ("photo", "photo", "Collection - Visual Media"),
    ".heif": ("photo", "photo", "Collection - Visual Media"),
    ".ico": ("photo", "photo", "Collection - Visual Media"),
    # Web / HTML
    ".html": ("html", "html", "Collection - Web Archives"),
    ".htm": ("html", "html", "Collection - Web Archives"),
    ".xhtml": ("html", "html", "Collection - Web Archives"),
    ".mhtml": ("html", "html", "Collection - Web Archives"),
    # Documents & Office
    ".txt": ("document", "document", "Collection - Documents"),
    ".rtf": ("document", "document", "Collection - Documents"),
    ".rst": ("document", "document", "Collection - Documents"),
    ".docx": ("document", "document", "Collection - Documents"),
    ".xlsx": ("document", "document", "Collection - Documents"),
    ".pptx": ("document", "document", "Collection - Documents"),
    ".odt": ("document", "document", "Collection - Documents"),
    ".epub": ("document", "document", "Collection - Documents"),
    # Structured Data
    ".json": ("data", "data", "Collection - Structured Data"),
    ".jsonl": ("data", "data", "Collection - Structured Data"),
    ".csv": ("data", "data", "Collection - Structured Data"),
    ".tsv": ("data", "data", "Collection - Structured Data"),
    ".yaml": ("data", "data", "Collection - Structured Data"),
    ".yml": ("data", "data", "Collection - Structured Data"),
    ".toml": ("data", "data", "Collection - Structured Data"),
    ".xml": ("data", "data", "Collection - Structured Data"),
    ".sql": ("data", "data", "Collection - Structured Data"),
    # Code
    ".py": ("code", "code", "Collection - Source Code"),
    ".js": ("code", "code", "Collection - Source Code"),
    ".ts": ("code", "code", "Collection - Source Code"),
    ".tsx": ("code", "code", "Collection - Source Code"),
    ".jsx": ("code", "code", "Collection - Source Code"),
    ".rs": ("code", "code", "Collection - Source Code"),
    ".go": ("code", "code", "Collection - Source Code"),
    ".sh": ("code", "code", "Collection - Source Code"),
    ".css": ("code", "code", "Collection - Source Code"),
    # Audio & Video
    ".mp3": ("audio", "audio", "Collection - Audio Media"),
    ".wav": ("audio", "audio", "Collection - Audio Media"),
    ".flac": ("audio", "audio", "Collection - Audio Media"),
    ".ogg": ("audio", "audio", "Collection - Audio Media"),
    ".m4a": ("audio", "audio", "Collection - Audio Media"),
    ".aac": ("audio", "audio", "Collection - Audio Media"),
    ".mp4": ("video", "video", "Collection - Video Media"),
    ".mov": ("video", "video", "Collection - Video Media"),
    ".mkv": ("video", "video", "Collection - Video Media"),
    ".webm": ("video", "video", "Collection - Video Media"),
    ".avi": ("video", "video", "Collection - Video Media"),
    # Archives
    ".zip": ("archive", "archive", "Collection - Archives"),
    ".tar": ("archive", "archive", "Collection - Archives"),
    ".gz": ("archive", "archive", "Collection - Archives"),
    ".7z": ("archive", "archive", "Collection - Archives"),
}

_SAFE_EXIF_TAGS = {"Make", "Model", "DateTimeOriginal", "DateTime", "Software", "LensModel"}
_MAX_EXCERPT = 500


@dataclass
class ExtractedFile:
    title: str
    original_filename: str
    extension: str
    content_type: str
    media_class: str
    source_kind: str
    default_collection_entity: str
    size_bytes: int
    metadata: dict[str, Any] = field(default_factory=dict)
    preview_excerpt: str = ""
    claims: list[str] = field(default_factory=list)
    tags: list[str] = field(default_factory=list)


class _SimpleHTMLInspector(HTMLParser):
    """Zero-dependency HTML metadata and readable-excerpt extractor."""

    def __init__(self) -> None:
        super().__init__()
        self.title_parts: list[str] = []
        self.description: str = ""
        self.canonical: str = ""
        self.headings: list[str] = []
        self.text_chunks: list[str] = []
        self._in_title = False
        self._in_heading = False
        self._current_heading: list[str] = []
        self._skip_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        t = tag.lower()
        attr_map = {k.lower(): (v or "") for k, v in attrs}
        if t in {"script", "style", "noscript", "svg"}:
            self._skip_depth += 1
        elif t == "title":
            self._in_title = True
        elif t in {"h1", "h2"}:
            self._in_heading = True
            self._current_heading = []
        elif t == "meta":
            name = attr_map.get("name", "").lower() or attr_map.get("property", "").lower()
            if name in {"description", "og:description"} and not self.description:
                self.description = attr_map.get("content", "").strip()
        elif t == "link":
            if attr_map.get("rel", "").lower() == "canonical" and not self.canonical:
                self.canonical = attr_map.get("href", "").strip()

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t in {"script", "style", "noscript", "svg"} and self._skip_depth > 0:
            self._skip_depth -= 1
        elif t == "title":
            self._in_title = False
        elif t in {"h1", "h2"} and self._in_heading:
            self._in_heading = False
            heading = re.sub(r"\s+", " ", "".join(self._current_heading)).strip()
            if heading and len(self.headings) < 8:
                self.headings.append(heading)

    def handle_data(self, data: str) -> None:
        if self._skip_depth > 0:
            return
        if self._in_title:
            self.title_parts.append(data)
            return
        if self._in_heading:
            self._current_heading.append(data)
        cleaned = re.sub(r"\s+", " ", data).strip()
        if cleaned and sum(len(c) for c in self.text_chunks) < _MAX_EXCERPT * 2:
            self.text_chunks.append(cleaned)


def classify_file(path: Path) -> tuple[str, str, str, str]:
    """Return (media_class, source_kind, default_collection_entity, content_type)."""
    ext = path.suffix.lower()
    media_class, source_kind, collection = MEDIA_CLASS_MAP.get(
        ext, ("file", "file", "Collection - General Files")
    )
    guessed, _ = mimetypes.guess_type(path.name)
    content_type = guessed or "application/octet-stream"
    return media_class, source_kind, collection, content_type


def is_bipartite_dropin_manifest(path: Path) -> bool:
    """Detect whether a JSON/JSONL/CSV file is a structured bipartite batch manifest vs raw data."""
    ext = path.suffix.lower()
    if ext == ".jsonl":
        try:
            for line in path.read_text(encoding="utf-8", errors="ignore").splitlines():
                s = line.strip()
                if not s or s.startswith("#"):
                    continue
                obj = json.loads(s)
                return isinstance(obj, dict) and (
                    "record_type" in obj or obj.get("type") in {"entity", "source", "daily"}
                )
        except Exception:
            return False
        return False

    if ext == ".json":
        try:
            obj = json.loads(path.read_text(encoding="utf-8", errors="ignore"))
            if isinstance(obj, dict):
                if "record_type" in obj:
                    return True
                if any(k in obj for k in ("entities", "sources", "daily")):
                    return True
            elif isinstance(obj, list) and obj and isinstance(obj[0], dict):
                return "record_type" in obj[0]
        except Exception:
            return False
        return False

    if ext == ".csv":
        try:
            with path.open("r", encoding="utf-8", errors="ignore", newline="") as fh:
                reader = csv.reader(fh)
                headers = {h.strip().lower() for h in next(reader, [])}
                return bool(headers & {"source_title", "entity_title", "source", "entity"})
        except Exception:
            return False

    return False


def _extract_pdf(path: Path) -> tuple[str | None, dict[str, Any], str, list[str]]:
    meta: dict[str, Any] = {}
    excerpt = ""
    claims: list[str] = []
    detected_title: str | None = None

    # Guard against multi-dozen-MB malformed PDFs blocking interactive triage previews
    try:
        if path.stat().st_size > 20 * 1024 * 1024:
            meta["extractor_note"] = "Large PDF (>20 MB); skipped inline page-1 parse for fast triage."
            claims.append("Large PDF fingerprinted and organized for presentation and future RAG chunking.")
            return None, meta, "", claims
    except OSError:
        pass

    try:
        import logging
        from pypdf import PdfReader

        logging.getLogger("pypdf").setLevel(logging.ERROR)
        reader = PdfReader(str(path), strict=False)
        meta["page_count"] = len(reader.pages)
        meta["encrypted"] = bool(reader.is_encrypted)
        doc_info = reader.metadata
        if doc_info:
            raw_title = (getattr(doc_info, "title", None) or "").strip()
            raw_author = (getattr(doc_info, "author", None) or "").strip()
            raw_subject = (getattr(doc_info, "subject", None) or "").strip()
            if raw_title:
                detected_title = raw_title
                meta["pdf_title"] = raw_title
            if raw_author:
                meta["author"] = raw_author
            if raw_subject:
                meta["subject"] = raw_subject
        if reader.pages and not reader.is_encrypted:
            first_text = reader.pages[0].extract_text() or ""
            excerpt = re.sub(r"\s+", " ", first_text).strip()[:_MAX_EXCERPT]
        claims.append(f"PDF document with {meta['page_count']} page(s) indexed for organization and future RAG chunking.")
    except Exception as exc:
        meta["extractor_note"] = f"Fallback PDF metadata only ({type(exc).__name__})"
        claims.append("PDF binary fingerprinted and stored in content-addressed blob store.")

    return detected_title, meta, excerpt, claims


def _extract_photo(path: Path) -> tuple[str | None, dict[str, Any], str, list[str]]:
    meta: dict[str, Any] = {}
    claims: list[str] = []
    ext = path.suffix.lower()

    if ext == ".svg":
        raw = path.read_text(encoding="utf-8", errors="ignore")[:8192]
        m_vb = re.search(r'viewBox=["\']([^"\']+)["\']', raw, re.IGNORECASE)
        m_w = re.search(r'\bwidth=["\']([^"\']+)["\']', raw, re.IGNORECASE)
        m_h = re.search(r'\bheight=["\']([^"\']+)["\']', raw, re.IGNORECASE)
        if m_vb:
            meta["viewBox"] = m_vb.group(1)
        if m_w:
            meta["width"] = m_w.group(1)
        if m_h:
            meta["height"] = m_h.group(1)
        meta["format"] = "SVG"
        claims.append("Vector SVG graphic archived with presentation metadata.")
        return None, meta, "", claims

    try:
        from PIL import ExifTags, Image

        with Image.open(path) as img:
            w, h = img.size
            meta["width"] = w
            meta["height"] = h
            meta["format"] = img.format or ext.lstrip(".").upper()
            meta["mode"] = img.mode
            if h > 0:
                meta["aspect_ratio"] = round(w / h, 3)

            exif_data = img.getexif()
            if exif_data:
                safe_exif: dict[str, str] = {}
                for tag_id, val in exif_data.items():
                    tag_name = ExifTags.TAGS.get(tag_id, str(tag_id))
                    if tag_name in _SAFE_EXIF_TAGS and val:
                        safe_exif[tag_name] = str(val).strip()
                if safe_exif:
                    meta["exif"] = safe_exif

            claims.append(f"{meta['format']} visual asset ({w}x{h}, {img.mode}) cataloged with GPS-stripped EXIF.")
    except Exception as exc:
        meta["extractor_note"] = f"Image metadata fallback ({type(exc).__name__})"
        claims.append(f"Visual asset ({ext.lstrip('.').upper()}) fingerprinted and stored in blob store.")

    return None, meta, "", claims


def _extract_html(path: Path) -> tuple[str | None, dict[str, Any], str, list[str]]:
    raw = path.read_text(encoding="utf-8", errors="ignore")
    inspector = _SimpleHTMLInspector()
    inspector.feed(raw)
    title = re.sub(r"\s+", " ", "".join(inspector.title_parts)).strip() or None
    meta: dict[str, Any] = {}
    if title:
        meta["html_title"] = title
    if inspector.description:
        meta["description"] = inspector.description
    if inspector.canonical:
        meta["canonical_url"] = inspector.canonical
    if inspector.headings:
        meta["headings"] = inspector.headings

    excerpt = inspector.description or " ".join(inspector.text_chunks)[:_MAX_EXCERPT]
    claims: list[str] = []
    if inspector.description:
        claims.append(inspector.description)
    elif inspector.headings:
        claims.append(f"HTML archive containing sections: {', '.join(inspector.headings[:4])}.")
    else:
        claims.append("HTML document archived with extracted structure and readable excerpt.")

    return title, meta, excerpt[:_MAX_EXCERPT], claims


def _extract_office(path: Path) -> tuple[str | None, dict[str, Any], str, list[str]]:
    meta: dict[str, Any] = {}
    title: str | None = None
    claims: list[str] = []
    try:
        with zipfile.ZipFile(path, "r") as zf:
            names = zf.namelist()
            meta["archive_entries"] = len(names)
            if "docProps/core.xml" in names:
                root = ET.fromstring(zf.read("docProps/core.xml"))
                for elem in root.iter():
                    tag = elem.tag.split("}")[-1].lower()
                    if tag == "title" and elem.text and elem.text.strip():
                        title = elem.text.strip()
                        meta["doc_title"] = title
                    elif tag == "creator" and elem.text and elem.text.strip():
                        meta["author"] = elem.text.strip()
            slides = [n for n in names if n.startswith("ppt/slides/slide") and n.endswith(".xml")]
            sheets = [n for n in names if n.startswith("xl/worksheets/sheet") and n.endswith(".xml")]
            if slides:
                meta["slide_count"] = len(slides)
            if sheets:
                meta["sheet_count"] = len(sheets)
        claims.append(f"Office document ({path.suffix.lstrip('.').upper()}) indexed with structural metadata.")
    except Exception:
        claims.append(f"Office file ({path.suffix.lstrip('.').upper()}) fingerprinted in blob store.")
    return title, meta, "", claims


def _extract_text_like(path: Path) -> tuple[str | None, dict[str, Any], str, list[str]]:
    raw = path.read_text(encoding="utf-8", errors="ignore")
    lines = raw.splitlines()
    meta = {
        "line_count": len(lines),
        "char_count": len(raw),
    }
    excerpt = re.sub(r"\s+", " ", raw[: _MAX_EXCERPT * 2]).strip()[:_MAX_EXCERPT]
    claims = [f"Text/structured file with {len(lines)} line(s) organized for presentation and future RAG indexing."]
    return None, meta, excerpt, claims


def extract_file_metadata(path: Path) -> ExtractedFile:
    """Inspect any file and return lightweight presentation metadata."""
    media_class, source_kind, collection, content_type = classify_file(path)
    size_bytes = path.stat().st_size
    ext = path.suffix.lower()

    detected_title: str | None = None
    meta: dict[str, Any] = {}
    excerpt = ""
    claims: list[str] = []

    if media_class == "pdf":
        detected_title, meta, excerpt, claims = _extract_pdf(path)
    elif media_class == "photo":
        detected_title, meta, excerpt, claims = _extract_photo(path)
    elif media_class == "html":
        detected_title, meta, excerpt, claims = _extract_html(path)
    elif ext in {".docx", ".xlsx", ".pptx"}:
        detected_title, meta, excerpt, claims = _extract_office(path)
    elif media_class in {"document", "data", "code"} and size_bytes <= 5 * 1024 * 1024:
        detected_title, meta, excerpt, claims = _extract_text_like(path)
    else:
        claims = [f"{media_class.capitalize()} file ({content_type}, {size_bytes} bytes) stored in content-addressed blob store."]

    title = (detected_title or path.stem).strip() or path.stem
    tags = [f"media/{media_class}"]
    if ext:
        tags.append(f"ext/{ext.lstrip('.')}")

    return ExtractedFile(
        title=title,
        original_filename=path.name,
        extension=ext,
        content_type=content_type,
        media_class=media_class,
        source_kind=source_kind,
        default_collection_entity=collection,
        size_bytes=size_bytes,
        metadata=meta,
        preview_excerpt=excerpt,
        claims=claims,
        tags=tags,
    )
