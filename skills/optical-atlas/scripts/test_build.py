#!/usr/bin/env python3
"""Offline build, schema scalability, loopback isolation, and hook API tests."""
from __future__ import annotations

import copy
import json
import sys
import threading
import unittest
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from providers.adapters import ingest_content
from scripts.build import build, validate
from scripts.serve import create_server

GREEK = json.loads((ROOT / "examples/greek-ethics.json").read_text(encoding="utf-8"))


class BuildAndSchemaTests(unittest.TestCase):
    def test_greek_ethics_demo_builds_cleanly(self) -> None:
        out = build(GREEK)
        self.assertIn("Greek &amp; Ethics Atlas", out)
        self.assertIn("Σ σ ς", out)
        self.assertNotIn("__NOTICES__", out)
        self.assertNotIn("__RUNTIME_CONFIG__", out)
        self.assertNotIn("<script src=", out)
        self.assertIn("ribbon-pop-bounce", out)
        self.assertIn("OpticalAtlasHooks", out)
        self.assertEqual(len([e for e in GREEK["entries"] if e["group"] == "alphabet"]), 24)
        self.assertEqual(len([e for e in GREEK["entries"] if e["group"] == "ethics"]), 12)

    def test_scalable_extensible_domain_context(self) -> None:
        custom = {
            "id": "research-radar",
            "title": "Research Radar",
            "description": "Arbitrary domain context exercising extensible v6 slots.",
            "defaultView": "catalog",
            "theme": "ocean",
            "capabilities": {"globe": False, "practice": False},
            "hooks": {"domain": "research"},
            "groups": [{"id": "papers", "label": "Papers"}],
            "entries": [
                {
                    "id": "optical-paper",
                    "group": "papers",
                    "title": "Refractive UI Systems",
                    "symbol": "R1",
                    "summary": "Real-time Snell refraction in interactive interfaces.",
                    "badges": ["WebGL2", "Spring Physics"],
                    "fields": {"Year": "2026", "Status": "Active"},
                    "subtitle": "Interactive optics benchmark",
                    "metrics": [{"label": "FPS", "value": "60"}, {"label": "Deps", "value": "0"}],
                    "callout": {"tone": "tip", "title": "Optics Tip", "text": "Reserve bloom for active routes."},
                    "code": {"lang": "css", "text": "@property --edge-angle { syntax: '<angle>'; }"},
                    "checklist": ["Verify desktop", "Verify mobile"],
                    "resources": [{"label": "Spec", "url": "https://example.com/spec"}],
                    "actions": [{"id": "cite", "label": "Cite"}],
                }
            ],
            "practice": [],
        }
        validate(custom)
        out = build(custom)
        self.assertIn("Research Radar", out)
        self.assertIn("Refractive UI Systems", out)
        self.assertIn("card-checklist", out)
        self.assertNotIn("Greek &amp; Ethics Atlas", out)

    def test_universal_content_adapters(self) -> None:
        md = """# Runbook\n## Core\n### Alpha Node\nConnects to [[Beta Node]].\n> Important reminder\n- [ ] Check socket\n```bash\necho ok\n```\n[Docs](https://example.com/docs)\n### Beta Node\nSecond node description.\n"""
        md_ctx = ingest_content(md, fmt="markdown")
        md_html = build(md_ctx)
        self.assertIn("Alpha Node", md_html)
        self.assertIn("beta-node", md_ctx["entries"][0].get("links", []))
        self.assertEqual(md_ctx["entries"][0]["code"]["lang"], "bash")
        self.assertEqual(md_ctx["entries"][0]["checklist"], ["Check socket"])

        csv_raw = "title,group,summary,owner,priority\nAPI Gateway,Infra,Routes traffic,Platform,P1\nCard UI,Frontend,Glass cards,Design,P0\n"
        csv_ctx = ingest_content(csv_raw, fmt="csv")
        csv_html = build(csv_ctx)
        self.assertIn("API Gateway", csv_html)
        self.assertEqual(csv_ctx["entries"][0]["fields"]["owner"], "Platform")

        txt_raw = "Deontology: Duty-based ethics\nUtilitarianism: Outcome-based ethics\n"
        txt_ctx = ingest_content(txt_raw, fmt="text")
        self.assertEqual(len(txt_ctx["entries"]), 2)
        self.assertIn("Deontology", build(txt_ctx))

        raw_json = [{"name": "Node X", "category": "Signals", "latency_ms": 12}]
        json_ctx = ingest_content(raw_json, fmt="json")
        self.assertIn("Node X", build(json_ctx))

    def test_quotes_and_markup_remain_escaped_data(self) -> None:
        c = copy.deepcopy(GREEK)
        c["entries"][0]["summary"] = "</script><b>amp & angle</b>"
        out = build(c)
        self.assertIn(r"\u003c/script\u003e\u003cb\u003eamp \u0026 angle", out)

    def test_validation_rejects_invalid_shapes(self) -> None:
        mutations = [
            lambda d: d["groups"][0].update(id="all"),
            lambda d: d["entries"][0].update(links=["not-in-catalog"]),
            lambda d: d["practice"][0].update(answer=55),
            lambda d: d.update(sources=[{"label": "Bad scheme", "url": "file:///sample"}]),
            lambda d: d.update(theme="neon-invalid"),
        ]
        for fn in mutations:
            c = copy.deepcopy(GREEK)
            fn(c)
            with self.assertRaises(ValueError):
                build(c)


class HostedServerAndHookTests(unittest.TestCase):
    def test_refuses_non_loopback_bind(self) -> None:
        with self.assertRaises(ValueError):
            create_server(host="0.0.0.0", port=0)
        with self.assertRaises(ValueError):
            create_server(host="10.10.10.233", port=0)

    def test_live_loopback_endpoints_and_hooks(self) -> None:
        server = create_server(host="127.0.0.1", port=0, live_reload=False)
        port = server.server_address[1]
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        base = f"http://127.0.0.1:{port}"
        try:
            with urlopen(f"{base}/api/health") as r:
                health = json.loads(r.read().decode("utf-8"))
                self.assertEqual(health["status"], "ok")
                self.assertEqual(health["host"], "127.0.0.1")

            with urlopen(f"{base}/api/contexts") as r:
                ctxs = json.loads(r.read().decode("utf-8"))["contexts"]
                self.assertTrue(any(c["id"] == "greek-ethics" for c in ctxs))

            with urlopen(f"{base}/") as r:
                html_doc = r.read().decode("utf-8")
                self.assertIn('"mode":"hosted"', html_doc)
                self.assertIn("Greek &amp; Ethics Atlas", html_doc)

            # Dispatch a ribbon action hook
            req = Request(
                f"{base}/api/hooks/action",
                data=json.dumps({"contextId": "greek-ethics", "action": "bookmark", "entryId": "alpha"}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urlopen(req) as r:
                res = json.loads(r.read().decode("utf-8"))
                self.assertTrue(res["ok"])

            with urlopen(f"{base}/api/hooks/actions") as r:
                recorded = json.loads(r.read().decode("utf-8"))["actions"]
                self.assertEqual(recorded[0]["entryId"], "alpha")

            # Hot-load a custom domain context via POST /api/context
            custom_ctx = {
                "id": "hot-preview",
                "title": "Hot Preview Atlas",
                "description": "Injected dynamically via backend hook.",
                "groups": [{"id": "core", "label": "Core"}],
                "entries": [{"id": "node-1", "group": "core", "title": "Node One", "symbol": "N1", "summary": "Live test node."}],
                "practice": [],
            }
            req_ctx = Request(
                f"{base}/api/context",
                data=json.dumps(custom_ctx).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urlopen(req_ctx) as r:
                self.assertEqual(r.status, 201)

            with urlopen(f"{base}/?context=hot-preview") as r:
                hot_html = r.read().decode("utf-8")
                self.assertIn("Hot Preview Atlas", hot_html)

            # Export standalone zero-network HTML
            with urlopen(f"{base}/api/export?id=greek-ethics") as r:
                exported = r.read().decode("utf-8")
                self.assertIn('"mode":"standalone"', exported)
                self.assertNotIn('"mode":"hosted"', exported)
        finally:
            server.shutdown()
            server.server_close()


if __name__ == "__main__":
    unittest.main()
