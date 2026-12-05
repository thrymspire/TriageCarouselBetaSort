"""Universal content ingestion adapters turning any source into an Optical Atlas context."""
from __future__ import annotations

import csv
import importlib
import io
import json
import re
from pathlib import Path
from typing import Any, Callable
from urllib.parse import urlparse

AdapterFn = Callable[[Any, dict[str, Any]], dict[str, Any]]

_REGISTRY: dict[str, AdapterFn] = {}


def register_adapter(name: str, fn: AdapterFn) -> None:
    """Register a custom content ingestion hook by format name."""
    _REGISTRY[name.lower()] = fn


def list_adapters() -> list[str]:
    return sorted(_REGISTRY.keys())


def slugify(text: str, fallback: str = "item", max_len: int = 56) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", (text or "").lower()).strip("-")
    if not s or not s[0].isalpha():
        s = f"{fallback}-{s}" if s else fallback
    return s[:max_len].rstrip("-") or fallback


def make_symbol(title: str, idx: int) -> str:
    words = [w for w in re.split(r"[^A-Za-z0-9]+", title or "") if w]
    if len(words) >= 2:
        sym = (words[0][0] + words[1][0]).upper()
    elif words:
        sym = words[0][:3].upper()
    else:
        sym = f"N{idx + 1}"
    return sym[:12]


def _unique_id(base: str, used: set[str], fallback: str = "item") -> str:
    cand = slugify(base, fallback=fallback)
    if cand not in used:
        used.add(cand)
        return cand
    i = 2
    while f"{cand[:50]}-{i}" in used:
        i += 1
    final = f"{cand[:50]}-{i}"
    used.add(final)
    return final


def _extract_frontmatter(text: str) -> tuple[dict[str, Any], str]:
    if not text.startswith("---\n"):
        return {}, text
    end = text.find("\n---", 4)
    if end < 0:
        return {}, text
    raw_fm = text[4:end]
    body = text[end + 4 :].lstrip("\n")
    meta: dict[str, Any] = {}
    for line in raw_fm.splitlines():
        if ":" not in line or line.strip().startswith("#"):
            continue
        k, v = line.split(":", 1)
        k = k.strip().lower()
        v = v.strip().strip('"').strip("'")
        if v.startswith("[") and v.endswith("]"):
            meta[k] = [item.strip().strip('"').strip("'") for item in v[1:-1].split(",") if item.strip()]
        elif v:
            meta[k] = v
    return meta, body


def _parse_markdown_body(body: str) -> dict[str, Any]:
    """Extract summary, fenced code, checklist tasks, callout, HTTPS resources, and wikilinks."""
    out: dict[str, Any] = {}
    code_match = re.search(r"```([a-zA-Z0-9_+-]*)\n(.*?)```", body, flags=re.S)
    if code_match:
        lang = code_match.group(1).strip() or "text"
        code_text = code_match.group(2).strip()
        if code_text:
            out["code"] = {"lang": lang[:32], "text": code_text[:8000]}
        body_no_code = body[: code_match.start()] + "\n" + body[code_match.end() :]
    else:
        body_no_code = body

    checklist = re.findall(r"^\s*[-*]\s+\[[ xX]\]\s+(.+)$", body_no_code, flags=re.M)
    if checklist:
        out["checklist"] = [c.strip()[:400] for c in checklist[:24]]

    quote_lines = [m.group(1).strip() for m in re.finditer(r"^\s*>\s?(.*)$", body_no_code, flags=re.M)]
    quote_lines = [q for q in quote_lines if q and not q.startswith("[!")]
    if quote_lines:
        out["callout"] = {"tone": "note", "title": "Note", "text": " ".join(quote_lines)[:2000]}

    resources: list[dict[str, str]] = []
    seen_urls: set[str] = set()
    for lbl, url in re.findall(r"\[([^\]]{1,100})\]\((https://[^\s)]+)\)", body_no_code):
        p = urlparse(url)
        if p.scheme == "https" and p.hostname and not p.username and url not in seen_urls:
            seen_urls.add(url)
            resources.append({"label": lbl.strip()[:120], "url": url[:4000]})
            if len(resources) >= 12:
                break
    if resources:
        out["resources"] = resources

    wikilinks = [m.group(1).split("|")[0].strip() for m in re.finditer(r"\[\[([^\]]+)\]\]", body_no_code)]
    out["_wikilinks"] = wikilinks

    clean_lines: list[str] = []
    for line in body_no_code.splitlines():
        st = line.strip()
        if not st or st.startswith(">") or re.match(r"^[-*]\s+\[[ xX]\]", st) or st.startswith("#"):
            continue
        clean_lines.append(re.sub(r"\[\[([^\]|]+)(?:\|([^\]]+))?\]\]", lambda m: m.group(2) or m.group(1), st))
    summary = " ".join(clean_lines).strip()
    out["summary"] = summary[:3800] if summary else "Reference entry."
    return out


def _finalize_wikilinks(entries: list[dict[str, Any]]) -> None:
    title_to_id = {e["title"].lower(): e["id"] for e in entries}
    id_set = {e["id"] for e in entries}
    for e in entries:
        raw_links = e.pop("_wikilinks", [])
        resolved: list[str] = []
        for target in raw_links:
            tid = title_to_id.get(target.lower()) or (slugify(target) if slugify(target) in id_set else None)
            if tid and tid != e["id"] and tid not in resolved:
                resolved.append(tid)
                if len(resolved) >= 24:
                    break
        if resolved:
            e["links"] = resolved


def adapt_markdown(source: Any, opts: dict[str, Any]) -> dict[str, Any]:
    """Ingest a single Markdown file, raw Markdown string, or directory of .md files."""
    used_ids: set[str] = set()
    used_groups: dict[str, str] = {}
    entries: list[dict[str, Any]] = []

    if isinstance(source, Path) and source.is_dir():
        md_files = sorted(p for p in source.rglob("*.md") if not any(part.startswith(".") for part in p.parts))
        if not md_files:
            raise ValueError(f"No .md files found under {source}")
        title = opts.get("title") or source.name.replace("-", " ").replace("_", " ").title()
        desc = opts.get("description") or f"Interactive Optical Atlas generated from {len(md_files)} Markdown documents."
        for idx, fp in enumerate(md_files[:250]):
            fm, body = _extract_frontmatter(fp.read_text(encoding="utf-8", errors="replace"))
            rel_parent = fp.parent.relative_to(source)
            grp_label = str(fm.get("group") or fm.get("category") or (rel_parent.parts[0] if rel_parent.parts else "Notes"))
            grp_id = slugify(grp_label, fallback="group")
            used_groups[grp_id] = grp_label
            entry_title = str(fm.get("title") or fp.stem.replace("-", " ").replace("_", " "))
            parsed = _parse_markdown_body(body)
            eid = _unique_id(entry_title, used_ids, fallback="note")
            entry: dict[str, Any] = {
                "id": eid,
                "group": grp_id,
                "title": entry_title[:400],
                "symbol": str(fm.get("symbol") or make_symbol(entry_title, idx))[:12],
                "summary": parsed["summary"],
                "meta": str(fp.relative_to(source)),
                "_wikilinks": parsed.get("_wikilinks", []),
            }
            for k in ("code", "callout", "checklist", "resources"):
                if k in parsed:
                    entry[k] = parsed[k]
            tags = fm.get("tags")
            if isinstance(tags, list) and tags:
                entry["tags"] = [str(t) for t in tags[:24]]
                entry["badges"] = [str(t)[:64] for t in tags[:6]]
            entries.append(entry)
    else:
        raw = source.read_text(encoding="utf-8", errors="replace") if isinstance(source, Path) else str(source)
        fm, body = _extract_frontmatter(raw)
        h1 = re.search(r"^#\s+(.+)$", body, flags=re.M)
        title = opts.get("title") or str(fm.get("title") or (h1.group(1).strip() if h1 else (source.stem if isinstance(source, Path) else "Markdown Atlas")))
        desc = opts.get("description") or str(fm.get("description") or f"Interactive Optical Atlas generated from {title}.")
        sections = re.split(r"(?=^##\s+)", body, flags=re.M)
        current_group = "Sections"
        for idx, sec in enumerate(sections):
            sec = sec.strip()
            if not sec:
                continue
            head_match = re.match(r"^##\s+(.+)$", sec, flags=re.M)
            if not head_match:
                if len(sections) == 1:
                    sec_title = title
                    sec_body = re.sub(r"^#\s+.+$", "", sec, count=1, flags=re.M).strip()
                else:
                    continue
            else:
                sec_title = head_match.group(1).strip()
                sec_body = sec[head_match.end() :].strip()

            # Sub-headings ### become entries grouped under ## when present
            subs = re.split(r"(?=^###\s+)", sec_body, flags=re.M)
            sub_items = [s.strip() for s in subs if re.match(r"^###\s+", s.strip())]
            if sub_items:
                grp_id = slugify(sec_title, fallback="section")
                used_groups[grp_id] = sec_title
                for s_idx, sub in enumerate(sub_items):
                    sm = re.match(r"^###\s+(.+)$", sub, flags=re.M)
                    stitle = sm.group(1).strip()
                    sbody = sub[sm.end() :].strip()
                    parsed = _parse_markdown_body(sbody)
                    eid = _unique_id(stitle, used_ids, fallback="entry")
                    entry = {
                        "id": eid,
                        "group": grp_id,
                        "title": stitle[:400],
                        "symbol": make_symbol(stitle, len(entries)),
                        "summary": parsed["summary"],
                        "_wikilinks": parsed.get("_wikilinks", []),
                    }
                    for k in ("code", "callout", "checklist", "resources"):
                        if k in parsed:
                            entry[k] = parsed[k]
                    entries.append(entry)
            else:
                grp_id = slugify(current_group, fallback="section")
                used_groups[grp_id] = current_group
                parsed = _parse_markdown_body(sec_body)
                eid = _unique_id(sec_title, used_ids, fallback="entry")
                entry = {
                    "id": eid,
                    "group": grp_id,
                    "title": sec_title[:400],
                    "symbol": make_symbol(sec_title, idx),
                    "summary": parsed["summary"],
                    "_wikilinks": parsed.get("_wikilinks", []),
                }
                for k in ("code", "callout", "checklist", "resources"):
                    if k in parsed:
                        entry[k] = parsed[k]
                entries.append(entry)

    if not entries:
        raise ValueError("Could not extract any entries from Markdown source")
    _finalize_wikilinks(entries)
    groups = [{"id": gid, "label": glbl} for gid, glbl in used_groups.items()]
    has_links = any(e.get("links") for e in entries)
    return {
        "id": slugify(opts.get("id") or title, fallback="atlas"),
        "title": title,
        "description": desc,
        "edition": opts.get("edition") or "Markdown artifact",
        "kicker": opts.get("kicker") or "OPTICAL ARTIFACT",
        "defaultView": opts.get("defaultView") or ("atlas" if has_links else "catalog"),
        "theme": opts.get("theme") or "aurora",
        "groups": groups,
        "entries": entries[:250],
        "practice": [],
    }


def adapt_csv(source: Any, opts: dict[str, Any]) -> dict[str, Any]:
    """Ingest CSV or TSV tables into structured Field Cards with automatic field grids."""
    raw = source.read_text(encoding="utf-8", errors="replace") if isinstance(source, Path) else str(source)
    delimiter = "\t" if opts.get("format") == "tsv" or (isinstance(source, Path) and source.suffix.lower() == ".tsv") else ","
    reader = csv.DictReader(io.StringIO(raw), delimiter=delimiter)
    rows = [r for r in reader if any((v or "").strip() for v in r.values())]
    if not rows:
        raise ValueError("CSV/TSV source has no data rows")

    headers = list(rows[0].keys())
    lower_map = {h.lower().strip(): h for h in headers if h}

    def pick(*candidates: str) -> str | None:
        for c in candidates:
            if c in lower_map:
                return lower_map[c]
        return None

    title_col = pick("title", "name", "term", "item", "label") or headers[0]
    summary_col = pick("summary", "description", "definition", "notes", "details", "text")
    group_col = pick("group", "category", "type", "section", "domain", "layer")
    symbol_col = pick("symbol", "code", "abbr", "icon", "key")
    tags_col = pick("tags", "badges", "keywords")
    links_col = pick("links", "related")
    reserved = {c for c in (title_col, summary_col, group_col, symbol_col, tags_col, links_col) if c}

    used_ids: set[str] = set()
    used_groups: dict[str, str] = {}
    entries: list[dict[str, Any]] = []

    for idx, row in enumerate(rows[:250]):
        etitle = (row.get(title_col) or f"Row {idx + 1}").strip()
        glabel = (row.get(group_col) or "Records").strip() if group_col else "Records"
        gid = slugify(glabel, fallback="group")
        used_groups[gid] = glabel
        esummary = (row.get(summary_col) or "").strip() if summary_col else ""
        fields = {
            h.strip()[:64]: str(row[h]).strip()[:500]
            for h in headers
            if h and h not in reserved and row.get(h) and str(row[h]).strip()
        }
        if not esummary:
            esummary = " · ".join(f"{k}: {v}" for k, v in list(fields.items())[:3]) or etitle
        eid = _unique_id(etitle, used_ids, fallback="row")
        entry: dict[str, Any] = {
            "id": eid,
            "group": gid,
            "title": etitle[:400],
            "symbol": ((row.get(symbol_col) or "").strip() or make_symbol(etitle, idx))[:12],
            "summary": esummary[:4000],
        }
        if fields:
            entry["fields"] = dict(list(fields.items())[:16])
        if tags_col and row.get(tags_col):
            tags = [t.strip() for t in re.split(r"[;,|]", row[tags_col]) if t.strip()]
            if tags:
                entry["tags"] = tags[:24]
                entry["badges"] = [t[:64] for t in tags[:6]]
        if links_col and row.get(links_col):
            entry["_wikilinks"] = [t.strip() for t in re.split(r"[;,|]", row[links_col]) if t.strip()]
        entries.append(entry)

    _finalize_wikilinks(entries)
    title = opts.get("title") or (source.stem.replace("-", " ").replace("_", " ").title() if isinstance(source, Path) else "Table Atlas")
    desc = opts.get("description") or f"Interactive Optical Atlas generated from {len(entries)} tabular records."
    return {
        "id": slugify(opts.get("id") or title, fallback="table-atlas"),
        "title": title,
        "description": desc,
        "edition": opts.get("edition") or "Tabular artifact",
        "kicker": opts.get("kicker") or "DATA ATLAS",
        "defaultView": opts.get("defaultView") or "catalog",
        "theme": opts.get("theme") or "aurora",
        "groups": [{"id": gid, "label": glbl} for gid, glbl in used_groups.items()],
        "entries": entries,
        "practice": [],
    }


def adapt_text(source: Any, opts: dict[str, Any]) -> dict[str, Any]:
    """Ingest plain text glossaries ('Term: Definition'), bullet lists, or paragraphs."""
    raw = source.read_text(encoding="utf-8", errors="replace") if isinstance(source, Path) else str(source)
    used_ids: set[str] = set()
    entries: list[dict[str, Any]] = []
    lines = [ln.strip() for ln in raw.splitlines() if ln.strip()]

    for idx, line in enumerate(lines[:250]):
        cleaned = re.sub(r"^[-*•]\s+", "", line)
        if ":" in cleaned and 1 <= cleaned.index(":") <= 70:
            left, right = cleaned.split(":", 1)
            etitle, esummary = left.strip(), right.strip() or left.strip()
        elif " — " in cleaned or " - " in cleaned:
            sep = " — " if " — " in cleaned else " - "
            left, right = cleaned.split(sep, 1)
            etitle, esummary = left.strip(), right.strip() or left.strip()
        else:
            etitle = cleaned[:60] + ("…" if len(cleaned) > 60 else "")
            esummary = cleaned
        eid = _unique_id(etitle, used_ids, fallback="note")
        entries.append(
            {
                "id": eid,
                "group": "notes",
                "title": etitle[:400],
                "symbol": make_symbol(etitle, idx),
                "summary": esummary[:4000],
            }
        )

    if not entries:
        raise ValueError("Text source is empty")
    title = opts.get("title") or (source.stem.replace("-", " ").replace("_", " ").title() if isinstance(source, Path) else "Notes Atlas")
    desc = opts.get("description") or f"Interactive Optical Atlas generated from {len(entries)} entries."
    return {
        "id": slugify(opts.get("id") or title, fallback="notes-atlas"),
        "title": title,
        "description": desc,
        "edition": opts.get("edition") or "Notes artifact",
        "kicker": opts.get("kicker") or "OPTICAL NOTES",
        "defaultView": opts.get("defaultView") or "catalog",
        "theme": opts.get("theme") or "aurora",
        "groups": [{"id": "notes", "label": "Notes"}],
        "entries": entries,
        "practice": [],
    }


def adapt_json(source: Any, opts: dict[str, Any]) -> dict[str, Any]:
    """Accept native Optical Atlas JSON or auto-adapt arbitrary JSON arrays/objects."""
    data = json.loads(source.read_text(encoding="utf-8")) if isinstance(source, Path) else (source if isinstance(source, (dict, list)) else json.loads(str(source)))
    if isinstance(data, dict) and {"id", "title", "description", "groups", "entries", "practice"} <= data.keys():
        return data

    # Auto-adapt arbitrary JSON arrays or dicts into Field Cards
    if isinstance(data, dict):
        items = data.get("items") or data.get("records") or data.get("entries") or [{"title": k, "summary": json.dumps(v, ensure_ascii=False) if isinstance(v, (dict, list)) else str(v)} for k, v in data.items()]
    elif isinstance(data, list):
        items = data
    else:
        raise ValueError("JSON input must be an object or array")

    used_ids: set[str] = set()
    used_groups: dict[str, str] = {}
    entries: list[dict[str, Any]] = []
    for idx, item in enumerate(items[:250]):
        if not isinstance(item, dict):
            item = {"title": f"Item {idx + 1}", "summary": str(item)}
        etitle = str(item.get("title") or item.get("name") or item.get("id") or f"Record {idx + 1}").strip()
        glabel = str(item.get("group") or item.get("category") or item.get("type") or "Records").strip()
        gid = slugify(glabel, fallback="group")
        used_groups[gid] = glabel
        esummary = str(item.get("summary") or item.get("description") or "").strip()
        fields: dict[str, str] = {}
        for k, v in item.items():
            if k in ("id", "title", "name", "group", "category", "type", "summary", "description", "symbol", "tags", "badges"):
                continue
            if v is not None and str(v).strip():
                fields[str(k)[:64]] = (json.dumps(v, ensure_ascii=False) if isinstance(v, (dict, list)) else str(v))[:500]
        if not esummary:
            esummary = " · ".join(f"{k}: {v}" for k, v in list(fields.items())[:3]) or etitle
        eid = _unique_id(str(item.get("id") or etitle), used_ids, fallback="rec")
        entry: dict[str, Any] = {
            "id": eid,
            "group": gid,
            "title": etitle[:400],
            "symbol": str(item.get("symbol") or make_symbol(etitle, idx))[:12],
            "summary": esummary[:4000],
        }
        if fields:
            entry["fields"] = dict(list(fields.items())[:16])
        entries.append(entry)

    if not entries:
        raise ValueError("JSON source produced zero entries")
    title = opts.get("title") or (source.stem.replace("-", " ").replace("_", " ").title() if isinstance(source, Path) else "JSON Atlas")
    desc = opts.get("description") or f"Interactive Optical Atlas generated from {len(entries)} JSON records."
    return {
        "id": slugify(opts.get("id") or title, fallback="json-atlas"),
        "title": title,
        "description": desc,
        "edition": opts.get("edition") or "JSON artifact",
        "kicker": opts.get("kicker") or "STRUCTURED DATA",
        "defaultView": opts.get("defaultView") or "catalog",
        "theme": opts.get("theme") or "aurora",
        "groups": [{"id": gid, "label": glbl} for gid, glbl in used_groups.items()],
        "entries": entries,
        "practice": [],
    }


def detect_format(source: Path) -> str:
    if source.is_dir():
        return "markdown"
    ext = source.suffix.lower()
    if ext == ".json":
        return "json"
    if ext in (".md", ".markdown"):
        return "markdown"
    if ext == ".csv":
        return "csv"
    if ext == ".tsv":
        return "tsv"
    return "text"


def load_custom_adapter(spec: str) -> AdapterFn:
    if ":" not in spec:
        raise ValueError("Custom adapter must use 'module.path:function_name' format")
    mod_name, fn_name = spec.split(":", 1)
    fn = getattr(importlib.import_module(mod_name), fn_name)
    if not callable(fn):
        raise TypeError(f"{spec} is not callable")
    return fn


def ingest_content(source: Any, fmt: str | None = None, adapter_spec: str | None = None, opts: dict[str, Any] | None = None) -> dict[str, Any]:
    """Run either a custom adapter hook or built-in format adapter to produce context JSON."""
    options = dict(opts or {})
    if adapter_spec:
        return load_custom_adapter(adapter_spec)(source, options)
    chosen = (fmt or (detect_format(source) if isinstance(source, Path) else "text")).lower()
    options["format"] = chosen
    if chosen not in _REGISTRY:
        raise ValueError(f"Unsupported format {chosen!r}. Available: {', '.join(list_adapters())}")
    return _REGISTRY[chosen](source, options)


# Register all built-in content ingestion hooks
register_adapter("json", adapt_json)
register_adapter("markdown", adapt_markdown)
register_adapter("md", adapt_markdown)
register_adapter("csv", adapt_csv)
register_adapter("tsv", adapt_csv)
register_adapter("text", adapt_text)
register_adapter("txt", adapt_text)
