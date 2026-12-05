#!/usr/bin/env python3
"""Validate an Optical Atlas context object and compile a standalone offline HTML artifact."""
from __future__ import annotations

import argparse
import html
import json
import re
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]

CSS_ORDER = [
    "styles/tokens.css",
    "styles/base.css",
    "styles/stage.css",
    "styles/cards.css",
    "styles/motion.css",
]

VALID_THEMES = {"aurora", "abyss", "arctic", "ocean", "violet"}
VALID_CAPABILITIES = {"globe", "practice", "trace", "compare", "studyDeck"}


def require(ok: bool, message: str) -> None:
    if not ok:
        raise ValueError(message)


def shape(x: Any, required: list[str], optional: list[str], where: str) -> None:
    require(isinstance(x, dict), f"{where} must be an object")
    missing = set(required) - x.keys()
    require(not missing, f"{where}: missing {sorted(missing)}")
    extra = x.keys() - set(required) - set(optional)
    require(not extra, f"{where}: unexpected {sorted(extra)}")


def string(s: Any, where: str, max_len: int = 4000) -> None:
    require(isinstance(s, str) and bool(s.strip()) and len(s) <= max_len, f"{where}: expected nonempty string (max {max_len})")


def ident(s: Any, where: str) -> None:
    require(isinstance(s, str) and bool(re.fullmatch(r"[a-z][a-z0-9-]{0,63}", s)), f"{where}: invalid id {s!r}")


def array(x: Any, where: str, lowest: int = 0, highest: int = 150) -> None:
    require(isinstance(x, list) and lowest <= len(x) <= highest, f"{where}: expected list of {lowest} to {highest} items")


def validate(d: dict[str, Any]) -> None:
    """Validate context data (100% backwards-compatible with v5 + extensible v6 slots)."""
    shape(
        d,
        ["id", "title", "description", "groups", "entries", "practice"],
        ["edition", "kicker", "footer", "about", "sources", "defaultView", "theme", "capabilities", "hooks"],
        "context",
    )
    ident(d["id"], "context")
    for k in set(d) - {"id", "groups", "entries", "practice", "sources", "capabilities", "hooks"}:
        string(d[k], k)

    require(d.get("defaultView", "atlas") in ("atlas", "catalog"), "defaultView must be atlas or catalog")
    if "theme" in d:
        require(d["theme"] in VALID_THEMES, f"theme must be one of {sorted(VALID_THEMES)}")
    if "capabilities" in d:
        caps = d["capabilities"]
        require(isinstance(caps, dict), "capabilities must be an object")
        require(caps.keys() <= VALID_CAPABILITIES, f"capabilities has unknown keys: {sorted(caps.keys() - VALID_CAPABILITIES)}")
        for ck, cv in caps.items():
            require(isinstance(cv, bool), f"capabilities.{ck} must be boolean")
    if "hooks" in d:
        require(isinstance(d["hooks"], dict), "hooks must be an object")

    array(d["groups"], "groups", 1, 24)
    array(d["entries"], "entries", 1, 250)
    array(d["practice"], "practice", 0, 60)

    groups: set[str] = set()
    entries: set[str] = set()
    used: set[str] = set()

    for g in d["groups"]:
        shape(g, ["id", "label"], [], "group")
        ident(g["id"], "group")
        string(g["label"], "group label")
        require(g["id"] not in groups | {"all"}, f"duplicate or reserved group ID: {g['id']}")
        groups.add(g["id"])

    for e in d["entries"]:
        shape(
            e,
            ["id", "group", "title", "symbol", "summary"],
            [
                "subtitle",
                "meta",
                "example",
                "links",
                "tags",
                "badges",
                "fields",
                "actions",
                "code",
                "callout",
                "checklist",
                "resources",
                "metrics",
            ],
            "entry",
        )
        ident(e["id"], "entry")
        require(e["id"] not in entries, f"duplicate entry ID: {e['id']}")
        entries.add(e["id"])
        require(isinstance(e["group"], str) and e["group"] in groups, f"unknown group: {e['group']!r}")
        used.add(e["group"])
        for k in set(e) - {
            "id",
            "group",
            "links",
            "tags",
            "badges",
            "fields",
            "actions",
            "code",
            "callout",
            "checklist",
            "resources",
            "metrics",
        }:
            string(e[k], k)
        require(len(e["symbol"]) <= 12, "symbol must fit a compact node (max 12 chars)")

        for k in ("tags", "links"):
            array(e.get(k, []), k, 0, 24)
            for item in e.get(k, []):
                string(item, k)

        if "badges" in e:
            array(e["badges"], "badges", 0, 12)
            for item in e["badges"]:
                string(item, "badge", max_len=64)

        if "fields" in e:
            fields = e["fields"]
            require(isinstance(fields, dict) and len(fields) <= 16, "fields must be an object with at most 16 pairs")
            for fk, fv in fields.items():
                string(fk, "field key", max_len=64)
                string(str(fv), f"fields.{fk}", max_len=500)

        if "actions" in e:
            array(e["actions"], "actions", 0, 6)
            for act in e["actions"]:
                shape(act, ["id", "label"], [], "entry action")
                ident(act["id"], "entry action")
                string(act["label"], "entry action label", max_len=48)

        if "code" in e:
            shape(e["code"], ["text"], ["lang"], "entry code")
            string(e["code"]["text"], "code.text", max_len=8000)
            if "lang" in e["code"]:
                string(e["code"]["lang"], "code.lang", max_len=32)

        if "callout" in e:
            shape(e["callout"], ["text"], ["tone", "title"], "entry callout")
            string(e["callout"]["text"], "callout.text", max_len=2000)
            if "tone" in e["callout"]:
                require(e["callout"]["tone"] in ("note", "tip", "important", "warning"), "invalid callout tone")
            if "title" in e["callout"]:
                string(e["callout"]["title"], "callout.title", max_len=120)

        if "checklist" in e:
            array(e["checklist"], "checklist", 0, 24)
            for item in e["checklist"]:
                string(item, "checklist item", max_len=400)

        if "resources" in e:
            array(e["resources"], "resources", 0, 12)
            for res in e["resources"]:
                shape(res, ["label", "url"], [], "entry resource")
                string(res["label"], "resource label", max_len=120)
                string(res["url"], "resource url", max_len=4000)
                rp = urlparse(res["url"])
                require(
                    rp.scheme == "https" and bool(rp.hostname) and not rp.username and not rp.password,
                    "entry resource must be HTTPS without credentials",
                )

        if "metrics" in e:
            array(e["metrics"], "metrics", 0, 8)
            for m in e["metrics"]:
                shape(m, ["label", "value"], [], "entry metric")
                string(m["label"], "metric label", max_len=64)
                string(str(m["value"]), "metric value", max_len=64)

    require(groups == used, "remove empty groups")

    for e in d["entries"]:
        links = e.get("links", [])
        require(
            len(set(links)) == len(links) and all(i in entries and i != e["id"] for i in links),
            f"invalid link for {e['id']}",
        )

    for q in d["practice"]:
        shape(q, ["prompt", "choices", "answer", "explanation"], [], "practice item")
        string(q["prompt"], "prompt")
        string(q["explanation"], "explanation")
        array(q["choices"], "choices", 2, 6)
        for c in q["choices"]:
            string(c, "choice")
        require(len(set(q["choices"])) == len(q["choices"]), "duplicate choices")
        require(type(q["answer"]) is int and 0 <= q["answer"] < len(q["choices"]), "answer index out of range")

    array(d.get("sources", []), "sources", 0, 30)
    for s in d.get("sources", []):
        shape(s, ["label", "url"], [], "source")
        string(s["label"], "label")
        string(s["url"], "url")
        p = urlparse(s["url"])
        require(p.scheme == "https" and bool(p.hostname) and not p.username and not p.password, "source must be HTTPS without credentials")


def _safe_json(obj: Any) -> str:
    return (
        json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
        .replace("<", "\\u003c")
        .replace(">", "\\u003e")
        .replace("&", "\\u0026")
    )


def build(d: dict[str, Any], runtime_config: dict[str, Any] | None = None) -> str:
    validate(d)
    assets = ROOT / "assets"

    css_parts = [(assets / rel).read_text(encoding="utf-8") for rel in CSS_ORDER]
    css = "\n".join(css_parts)

    js_dir = assets / "js"
    app = (
        (js_dir / "atlas.js")
        .read_text(encoding="utf-8")
        .replace("/* HOOKS_MODULE */", (js_dir / "hooks.js").read_text(encoding="utf-8"))
        .replace("/* NETWORK_MODULE */", (js_dir / "network.js").read_text(encoding="utf-8"))
        .replace("/* CARDS_MODULE */", (js_dir / "cards.js").read_text(encoding="utf-8"))
        .replace("/* TETHERS_MODULE */", (js_dir / "tethers.js").read_text(encoding="utf-8"))
    )

    vendor = assets / "upstream.js"
    notices = ""
    if vendor.exists():
        app += "\n" + vendor.read_text(encoding="utf-8")
        upstream_css = assets / "styles/upstream.css"
        if upstream_css.exists():
            css += "\n" + upstream_css.read_text(encoding="utf-8")
        notices_path = assets / "NOTICES.txt"
        if notices_path.exists():
            notices = "<!--\n" + notices_path.read_text(encoding="utf-8").replace("--", "—") + "\n-->"

    cfg = runtime_config if runtime_config is not None else {"mode": "standalone"}
    fields = {
        "PAGE_TITLE": html.escape(d["title"]),
        "CSS": css,
        "APP": re.sub(r"</script", r"<\\/script", app, flags=re.I),
        "DATA": _safe_json(d),
        "RUNTIME_CONFIG": _safe_json(cfg),
        "NOTICES": notices,
    }
    shell = (assets / "shell.html").read_text(encoding="utf-8")
    return re.sub(r"__(PAGE_TITLE|CSS|APP|DATA|RUNTIME_CONFIG|NOTICES)__", lambda m: fields[m[1]], shell)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("context", type=Path, help="Input context JSON file")
    p.add_argument("output", type=Path, help="Destination standalone HTML file")
    a = p.parse_args()
    try:
        result = build(json.loads(a.context.read_text(encoding="utf-8")))
        a.output.parent.mkdir(parents=True, exist_ok=True)
        a.output.write_text(result, encoding="utf-8")
    except (ValueError, OSError) as e:
        p.exit(2, f"{e}\n")


if __name__ == "__main__":
    main()
