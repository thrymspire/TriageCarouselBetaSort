"""Ultra-fast bounded universal file preview (peek) engine for every file type on the swipe card."""

from __future__ import annotations

import csv
import io
import re
import tarfile
import xml.etree.ElementTree as ET
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .extractors import classify_file, extract_file_metadata

MAX_TEXT_PEEK_BYTES = 16 * 1024  # 16 KB bounded read for instant preview
MAX_TEXT_PEEK_LINES = 80
MAX_ARCHIVE_ENTRIES = 30
MAX_BINARY_HEX_BYTES = 256

_MAGIC_SIGNATURES: list[tuple[bytes, str]] = [
    (b"%PDF-", "PDF Document"),
    (b"\x89PNG\r\n\x1a\n", "PNG Image"),
    (b"\xff\xd8\xff", "JPEG Image"),
    (b"GIF87a", "GIF Image (87a)"),
    (b"GIF89a", "GIF Image (89a)"),
    (b"RIFF", "RIFF Media Container (WAV / WEBP / AVI)"),
    (b"PK\x03\x04", "ZIP / Office OpenXML Archive"),
    (b"\x1f\x8b\x08", "GZIP Compressed Stream"),
    (b"SQLite format 3\x00", "SQLite 3 Database"),
    (b"GGUF", "GGUF Local LLM Model Weights"),
    (b"\x7fELF", "Linux ELF Binary / Shared Library"),
    (b"MZ", "Windows PE / DOS Executable"),
    (b"\xfe\xed\xfa\xce", "Mach-O Binary (32-bit)"),
    (b"\xcf\xfa\xed\xfe", "Mach-O Binary (64-bit)"),
    (b"ID3", "MP3 Audio (ID3)"),
    (b"fLaC", "FLAC Lossless Audio"),
    (b"OggS", "Ogg Audio / Video Container"),
    (b"\x1aE\xdf\xa3", "Matroska / WebM Video (MKV/WEBM)"),
    (b"BZh", "Bzip2 Compressed Archive"),
    (b"\xfd7zXZ\x00", "XZ Compressed Archive"),
    (b"7z\xbc\xaf\x27\x1c", "7-Zip Archive"),
    (b"-----BEGIN ", "PEM Cryptographic Key / Certificate"),
]


def detect_magic_signature(head: bytes) -> str:
    """Identify true binary file type from its leading magic bytes (independent of extension)."""
    if not head:
        return "Empty File (0 bytes)"
    for sig, label in _MAGIC_SIGNATURES:
        if head.startswith(sig):
            if sig == b"RIFF" and len(head) >= 12:
                fourcc = head[8:12]
                if fourcc == b"WEBP":
                    return "WebP Image"
                if fourcc == b"WAVE":
                    return "WAV Audio"
                if fourcc == b"AVI ":
                    return "AVI Video"
            return label
    if len(head) >= 12 and head[4:8] == b"ftyp":
        brand = head[8:12].decode("ascii", errors="ignore").strip()
        return f"ISO Base Media / MP4 / HEIC ({brand or 'ftyp'})"
    # Check if mostly printable UTF-8 text
    sample = head[:512]
    if b"\x00" not in sample:
        try:
            sample.decode("utf-8")
            return "UTF-8 Plain Text / Source"
        except UnicodeDecodeError:
            pass
    return "Binary / Proprietary Format"


def _format_hex_dump(data: bytes) -> str:
    lines: list[str] = []
    for offset in range(0, len(data), 16):
        chunk = data[offset : offset + 16]
        hex_part = " ".join(f"{b:02x}" for b in chunk)
        ascii_part = "".join(chr(b) if 32 <= b <= 126 else "." for b in chunk)
        lines.append(f"{offset:04x}  {hex_part:<47}  |{ascii_part}|")
    return "\n".join(lines)


def _extract_printable_strings(data: bytes, min_len: int = 5, max_items: int = 12) -> list[str]:
    found = re.findall(rb"[ -~]{%d,}" % min_len, data)
    out: list[str] = []
    for raw in found:
        s = raw.decode("ascii", errors="ignore").strip()
        if s and s not in out:
            out.append(s[:120])
        if len(out) >= max_items:
            break
    return out


def _peek_office_text(path: Path) -> tuple[str, list[str]]:
    """Fast bounded XML text peek for DOCX, XLSX, and PPTX using stdlib zipfile."""
    ext = path.suffix.lower()
    notes: list[str] = []
    snippets: list[str] = []
    try:
        with zipfile.ZipFile(path, "r") as zf:
            names = zf.namelist()
            if ext == ".docx" and "word/document.xml" in names:
                root = ET.fromstring(zf.read("word/document.xml")[:262144])
                for elem in root.iter():
                    if elem.tag.endswith("}t") and elem.text:
                        snippets.append(elem.text)
                        if sum(len(s) for s in snippets) > 3000:
                            break
                return " ".join(snippets)[:3000], notes
            if ext == ".pptx":
                slides = sorted(
                    n for n in names if n.startswith("ppt/slides/slide") and n.endswith(".xml")
                )
                notes.append(f"{len(slides)} slide(s)")
                for idx, sname in enumerate(slides[:3], start=1):
                    root = ET.fromstring(zf.read(sname)[:131072])
                    slide_texts = [e.text.strip() for e in root.iter() if e.tag.endswith("}t") and e.text and e.text.strip()]
                    if slide_texts:
                        snippets.append(f"[Slide {idx}] " + " · ".join(slide_texts[:12]))
                return "\n".join(snippets)[:3000], notes
            if ext == ".xlsx":
                sheets = sorted(n for n in names if n.startswith("xl/worksheets/sheet") and n.endswith(".xml"))
                notes.append(f"{len(sheets)} worksheet(s)")
                if "xl/sharedStrings.xml" in names:
                    root = ET.fromstring(zf.read("xl/sharedStrings.xml")[:131072])
                    vals = [e.text.strip() for e in root.iter() if e.tag.endswith("}t") and e.text and e.text.strip()]
                    if vals:
                        return "Cells / Strings:\n" + " | ".join(vals[:80]), notes
                return f"Excel workbook with {len(sheets)} sheet(s).", notes
    except Exception as exc:
        notes.append(f"Office peek fallback: {type(exc).__name__}")
    return "", notes


def _peek_archive_listing(path: Path) -> list[dict[str, Any]]:
    """Fast listing of up to MAX_ARCHIVE_ENTRIES inside ZIP / TAR / TGZ archives."""
    ext = path.suffix.lower()
    entries: list[dict[str, Any]] = []
    try:
        if ext == ".zip":
            with zipfile.ZipFile(path, "r") as zf:
                for info in zf.infolist()[:MAX_ARCHIVE_ENTRIES]:
                    entries.append({"name": info.filename, "size_bytes": info.file_size, "is_dir": info.is_dir()})
        elif ext in {".tar", ".gz", ".tgz"} and tarfile.is_tarfile(path):
            with tarfile.open(path, "r:*") as tf:
                for member in tf.getmembers()[:MAX_ARCHIVE_ENTRIES]:
                    entries.append({"name": member.name, "size_bytes": member.size, "is_dir": member.isdir()})
    except Exception:
        pass
    return entries


def _peek_csv_table(raw_text: str, delimiter: str = ",") -> dict[str, Any] | None:
    try:
        reader = csv.reader(io.StringIO(raw_text), delimiter=delimiter)
        rows = []
        for idx, row in enumerate(reader):
            rows.append([cell[:80] for cell in row[:12]])
            if idx >= 10:
                break
        if len(rows) >= 2:
            return {"headers": rows[0], "rows": rows[1:]}
    except Exception:
        pass
    return None


def peek_file_preview(path: Path, rel_path: str) -> dict[str, Any]:
    """Generate a fast, bounded, rich preview payload for ANY file type in < 30ms."""
    st = path.stat()
    size_bytes = st.st_size
    modified_iso = datetime.fromtimestamp(st.st_mtime, tz=timezone.utc).isoformat()
    media_class, source_kind, collection, content_type = classify_file(path)
    ext = path.suffix.lower()

    with path.open("rb") as fh:
        head = fh.read(MAX_TEXT_PEEK_BYTES)

    magic_type = detect_magic_signature(head)
    payload: dict[str, Any] = {
        "rel_path": rel_path,
        "filename": path.name,
        "extension": ext,
        "media_class": media_class,
        "source_kind": source_kind,
        "content_type": content_type,
        "size_bytes": size_bytes,
        "modified_at": modified_iso,
        "magic_type": magic_type,
        "default_collection": collection,
        "preview_kind": "binary",  # image | pdf | html | audio | video | table | text | archive | binary
        "text_preview": "",
        "truncated": size_bytes > MAX_TEXT_PEEK_BYTES,
        "table": None,
        "archive_entries": [],
        "hex_preview": "",
        "strings_preview": [],
        "metadata": {},
    }

    # 1. Photos / Images
    if media_class == "photo" and ext in {".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".svg", ".ico", ".avif"}:
        extracted = extract_file_metadata(path)
        payload["preview_kind"] = "image"
        payload["metadata"] = extracted.metadata
        return payload

    # 2. PDFs (visual browser embed + fast extracted text)
    if media_class == "pdf":
        extracted = extract_file_metadata(path)
        payload["preview_kind"] = "pdf"
        payload["metadata"] = extracted.metadata
        payload["text_preview"] = extracted.preview_excerpt or ""
        return payload

    # 3. HTML / Web pages (sandboxed iframe + readable text)
    if media_class == "html":
        extracted = extract_file_metadata(path)
        payload["preview_kind"] = "html"
        payload["metadata"] = extracted.metadata
        payload["text_preview"] = extracted.preview_excerpt or head.decode("utf-8", errors="replace")[:3000]
        return payload

    # 4. Audio & Video (streamable with HTTP Range)
    if media_class == "audio":
        payload["preview_kind"] = "audio"
        return payload
    if media_class == "video":
        payload["preview_kind"] = "video"
        return payload

    # 5. Office Docs (DOCX / XLSX / PPTX)
    if ext in {".docx", ".xlsx", ".pptx"}:
        extracted = extract_file_metadata(path)
        office_text, notes = _peek_office_text(path)
        payload["preview_kind"] = "text"
        payload["metadata"] = {**extracted.metadata, **({"peek_notes": notes} if notes else {})}
        payload["text_preview"] = office_text or "(No readable text extracted from Office document)"
        return payload

    # 6. Archives (ZIP / TAR / TGZ)
    if media_class == "archive" or (ext in {".zip", ".tar", ".tgz"}):
        entries = _peek_archive_listing(path)
        payload["preview_kind"] = "archive"
        payload["archive_entries"] = entries
        payload["text_preview"] = "\n".join(
            f"{'[DIR] ' if e['is_dir'] else ''}{e['name']} ({e['size_bytes']} B)" for e in entries
        )
        return payload

    # 7. CSV / TSV (structured preview table + raw text)
    if ext in {".csv", ".tsv"}:
        raw_text = head.decode("utf-8", errors="replace")
        delim = "\t" if ext == ".tsv" else ","
        table = _peek_csv_table(raw_text, delimiter=delim)
        if table:
            payload["preview_kind"] = "table"
            payload["table"] = table
            payload["text_preview"] = "\n".join(raw_text.splitlines()[:MAX_TEXT_PEEK_LINES])
            return payload

    # 8. Text, Markdown, Code, JSON/JSONL/YAML/TOML/XML/SQL/etc.
    is_text = (
        media_class in {"code", "data", "document"}
        or ext in {".md", ".markdown", ".log", ".ini", ".cfg", ".conf", ".env", ".gitignore", ".csv", ".tsv"}
        or magic_type == "UTF-8 Plain Text / Source"
    )
    if is_text and b"\x00" not in head[:2048]:
        raw_text = head.decode("utf-8", errors="replace")
        lines = raw_text.splitlines()
        payload["preview_kind"] = "text"
        payload["text_preview"] = "\n".join(lines[:MAX_TEXT_PEEK_LINES])
        payload["metadata"] = {"preview_lines": min(len(lines), MAX_TEXT_PEEK_LINES)}
        return payload

    # 9. Universal Binary Fallback (Magic signature + Hex dump + Printable strings peek)
    payload["preview_kind"] = "binary"
    payload["hex_preview"] = _format_hex_dump(head[:MAX_BINARY_HEX_BYTES])
    payload["strings_preview"] = _extract_printable_strings(head[:4096])
    return payload
