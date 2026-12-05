"""Tests for Vanguard v3 Sovereign Loopback Isolation (BND-NET-01) and Passive HUD HTTP API."""

import json
import threading
import urllib.error
import urllib.request
from pathlib import Path
import pytest

from bipartite.hud import create_hud_server, validate_loopback_host


def test_loopback_host_policy_blocks_non_loopback() -> None:
    assert validate_loopback_host("127.0.0.1") == "127.0.0.1"
    assert validate_loopback_host("localhost") == "127.0.0.1"
    assert validate_loopback_host("::1") == "::1"

    for bad in ("", "0.0.0.0", "::", "10.10.10.233", "192.168.1.50", "example.com"):
        with pytest.raises(ValueError):
            validate_loopback_host(bad)


def test_passive_hud_hover_stage_swipe_undo_finalize_api(tmp_path: Path) -> None:
    archive = tmp_path / "hud_archive"
    (archive / "web").mkdir(parents=True)
    (archive / "web" / "page.html").write_text("<html><head><title>Web Page</title></head><body>Hi</body></html>", encoding="utf-8")

    # Start HUD unattached on ephemeral 127.0.0.1 port
    server = create_hud_server(vault_root=None, host="127.0.0.1", port=0)
    host, port = server.server_address[0], server.server_address[1]
    assert host == "127.0.0.1"
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()

    base = f"http://127.0.0.1:{port}"
    try:
        # 1. GET / returns HTML + GET /api/status starts unattached
        with urllib.request.urlopen(f"{base}/") as r:
            assert r.status == 200
            html = r.read().decode("utf-8")
            assert "4-WAY ROTATING TRIAGE CAROUSEL" in html
        with urllib.request.urlopen(f"{base}/static/carousel.js") as r:
            assert r.status == 200
            assert "TriageCarouselMachine" in r.read().decode("utf-8")
        with urllib.request.urlopen(f"{base}/api/status") as r:
            st = json.loads(r.read().decode("utf-8"))
            assert st["attached"] is False
            assert st["loopback_locked"] is True

        # 2. POST /api/archive/target hovers over our archive
        req = urllib.request.Request(
            f"{base}/api/archive/target",
            data=json.dumps({"target_path": str(archive)}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req) as r:
            hovered = json.loads(r.read().decode("utf-8"))
            assert hovered["ok"] is True

        # 3. POST /api/archive/stage-dir stages whole open dir
        req = urllib.request.Request(
            f"{base}/api/archive/stage-dir",
            data=b"{}",
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req) as r:
            staged = json.loads(r.read().decode("utf-8"))
            assert staged["total_staged"] == 1

        # 4. HTML preview enforces strict CSP sandbox header
        with urllib.request.urlopen(f"{base}/api/triage/preview?path=web/page.html") as r:
            assert r.headers.get("Content-Security-Policy") == "sandbox"

        # 5. Swipe Right organizes into 02_Files/Research/HTML/page.html
        req = urllib.request.Request(
            f"{base}/api/triage/decide",
            data=json.dumps({"rel_path": "web/page.html", "decision": {"disposition": "approve_ingest", "domain": "research"}}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req) as r:
            dec = json.loads(r.read().decode("utf-8"))
            assert dec["organized_path"] == "02_Files/Research/HTML/page.html"

        # 6. Organized file preview enforces CSP sandbox
        with urllib.request.urlopen(f"{base}/api/file?path=02_Files/Research/HTML/page.html") as r:
            assert r.headers.get("Content-Security-Policy") == "sandbox"

        # 7. Finalize seals Manifest + Live Daily
        req = urllib.request.Request(
            f"{base}/api/archive/finalize",
            data=json.dumps({"prune_empty": True}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req) as r:
            fin = json.loads(r.read().decode("utf-8"))
            assert fin["ok"] is True
            assert fin["receipt"]["ready_to_detach"] is True

        # 8. Cross-origin / DNS rebinding Host header is rejected with 403
        bad_req = urllib.request.Request(f"{base}/api/status", headers={"Origin": "https://evil.example"})
        with pytest.raises(urllib.error.HTTPError) as exc:
            urllib.request.urlopen(bad_req)
        assert exc.value.code == 403
    finally:
        server.shutdown()
        server.server_close()
