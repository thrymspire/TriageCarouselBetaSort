"""End-to-end integration tests for Vanguard × Optical Atlas interleaving."""

from __future__ import annotations

import json
import threading
import urllib.request
from pathlib import Path

import pytest

from bipartite.archive import bootstrap_archive_obsidian, stage_whole_directory
from bipartite.atlas import (
    OPTICAL_ATLAS_ROOT,
    apply_obsidian_optical_atlas,
    archive_to_atlas_context,
    compile_optical_atlas,
    optical_atlas_status,
)
from bipartite.hud import create_hud_server
from bipartite.triage import commit_triage_decision
from bipartite.vanguard import export_vault, main as vanguard_main, run_doctor


def _build_sample_archive(tmp_path: Path) -> Path:
    archive = tmp_path / "sample_archive"
    archive.mkdir()
    (archive / "research_notes.txt").write_text(
        "Optical fiber dispersion and bipartite graph sphere notes.", encoding="utf-8"
    )
    (archive / "2026_personal_tax_ssn.txt").write_text(
        "CONFIDENTIAL SSN 123-45-6789 BANK ACCOUNT", encoding="utf-8"
    )
    bootstrap_archive_obsidian(archive)
    stage_whole_directory(archive, bootstrap=False)

    # Approve research file -> 02_Files/ + 03_Sources/ + 03_Entities/
    res_ok = commit_triage_decision(
        archive,
        "research_notes.txt",
        {
            "sensitivity": "internal",
            "disposition": "approve_ingest",
            "partition_role": "v_source_stub",
            "retention_policy": "seaweedfs_immutable",
            "rag_policy": "rag_eligible",
            "domain": "research",
            "entities": "Optical Backbone",
            "reviewer_notes": "Clean research artifact.",
        },
    )
    assert res_ok["ok"] is True

    # Quarantine sensitive SSN file -> _quarantine/
    res_q = commit_triage_decision(
        archive,
        "2026_personal_tax_ssn.txt",
        {
            "sensitivity": "restricted",
            "disposition": "quarantine_sensitive",
            "partition_role": "excluded_quarantine",
            "retention_policy": "local_only",
            "rag_policy": "rag_blocked",
            "domain": "personal",
        },
    )
    assert res_q["ok"] is True
    return archive


def test_obsidian_template_interleaves_optical_atlas_3d_pack(tmp_path: Path) -> None:
    archive = tmp_path / "vault_check"
    archive.mkdir()
    bootstrap_archive_obsidian(archive)

    assert (archive / ".obsidian" / "snippets" / "optical-atlas-ui.css").is_file()
    assert (archive / ".obsidian" / "snippets" / "vanguard-bipartite-3d-pulse.css").is_file()
    assert (archive / ".obsidian" / "snippets" / "vanguard-tactile-glass.css").is_file()
    assert (archive / ".obsidian" / "plugins" / "3d-graph-new" / "main.js").is_file()
    assert (archive / ".obsidian" / "plugins" / "3d-graph-new" / "styles.css").is_file()

    appearance = json.loads((archive / ".obsidian" / "appearance.json").read_text(encoding="utf-8"))
    assert "optical-atlas-ui" in appearance["enabledCssSnippets"]
    assert "vanguard-bipartite-3d-pulse" in appearance["enabledCssSnippets"]
    assert appearance["accentColor"] == "#4ff3ff"

    data_3d = json.loads(
        (archive / ".obsidian" / "plugins" / "3d-graph-new" / "data.json").read_text(encoding="utf-8")
    )
    titles = [s["title"] for s in data_3d["savedSettings"]]
    assert any("Optical Atlas Bipartite Sphere" in t for t in titles)
    assert data_3d["pluginSetting"]["maxNodeNumber"] >= 15000


def test_archive_compiles_to_zero_network_optical_atlas_and_excludes_quarantine(tmp_path: Path) -> None:
    archive = _build_sample_archive(tmp_path)
    out_html = tmp_path / "archive-atlas.html"

    ctx = archive_to_atlas_context(archive, theme="aurora", view="atlas")
    assert len(ctx["entries"]) >= 2
    assert any(e["group"] == "partition-u-hubs" for e in ctx["entries"])

    res = compile_optical_atlas(archive, output_path=out_html, fmt="vanguard-archive", theme="aurora")
    assert res["ok"] is True
    assert res["zero_network"] is True
    assert out_html.is_file()

    html_text = out_html.read_text(encoding="utf-8")
    assert "<script src=" not in html_text
    assert "__NOTICES__" not in html_text
    assert "Optical Backbone" in html_text
    assert "ribbon-pop-bounce" in html_text
    # Quarantined sensitive file & SSN MUST NEVER leak into exported HTML
    assert "123-45-6789" not in html_text
    assert "2026_personal_tax_ssn" not in html_text


def test_cli_atlas_export_and_universal_formats(tmp_path: Path) -> None:
    archive = _build_sample_archive(tmp_path)

    # 1. export --mode optical-atlas
    exp = export_vault(archive, mode="optical-atlas")
    assert exp["mode"] == "optical-atlas"
    assert Path(exp["output"]).is_file()

    # 2. CLI `vanguard atlas` on bundled Greek & Ethics JSON
    greek_out = tmp_path / "greek.html"
    rc = vanguard_main(
        ["atlas", str(OPTICAL_ATLAS_ROOT / "examples" / "greek-ethics.json"), str(greek_out), "--theme", "violet"]
    )
    assert rc == 0
    assert greek_out.is_file()
    assert "Greek &amp; Ethics Atlas" in greek_out.read_text(encoding="utf-8")

    # 3. CLI `vanguard atlas` on CSV
    csv_src = tmp_path / "metrics.csv"
    csv_src.write_text("title,category,summary\nNode Alpha,Core,Primary optical hub\nNode Beta,Edge,Secondary stub\n", encoding="utf-8")
    csv_out = tmp_path / "metrics.html"
    rc2 = vanguard_main(["atlas", str(csv_src), str(csv_out), "--view", "catalog"])
    assert rc2 == 0
    assert csv_out.is_file()
    assert "Node Alpha" in csv_out.read_text(encoding="utf-8")

    # 4. Doctor reports bundled Optical Atlas
    doc = run_doctor(archive)
    assert doc["optical_atlas_bundled"] is True
    assert "vanguard-archive" in doc["optical_atlas_adapters"]


def test_hud_optical_atlas_endpoints_and_ui_dna(tmp_path: Path) -> None:
    archive = _build_sample_archive(tmp_path)
    srv = create_hud_server(vault_root=archive, host="127.0.0.1", port=0)
    port = srv.server_address[1]
    thread = threading.Thread(target=srv.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{port}"
    try:
        # HUD index + tokens + CSS carry full Optical Atlas main theme & embedded 3D Globe
        index_html = urllib.request.urlopen(f"{base}/").read().decode("utf-8")
        assert 'data-theme="aurora"' in index_html
        assert "OPTICAL ATLAS" in index_html
        assert "atlas-seal" in index_html
        assert "hud-theme-select" in index_html
        assert "atlas-live-frame" in index_html
        assert "btn-atlas-ribbon" in index_html
        assert "atlas-tether-layer" in index_html

        tokens_css = urllib.request.urlopen(f"{base}/static/tokens.css").read().decode("utf-8")
        assert "--bg: #020617" in tokens_css
        for theme_name in ("aurora", "abyss", "arctic", "ocean", "violet"):
            assert f'data-theme="{theme_name}"' in tokens_css

        css_text = urllib.request.urlopen(f"{base}/static/app.css").read().decode("utf-8")
        assert "@property --edge-angle" in css_text
        assert "oa-ribbon-bounce-in" in css_text
        assert "atlas-stage-shell" in css_text

        # Reference demo preview works even via ?demo=1
        demo_html = urllib.request.urlopen(f"{base}/api/atlas/preview?theme=violet&demo=1").read().decode("utf-8")
        assert "Greek &amp; Ethics Atlas" in demo_html
        assert "<script src=" not in demo_html

        # GET /api/atlas/status
        status = json.loads(urllib.request.urlopen(f"{base}/api/atlas/status").read().decode("utf-8"))
        assert status["bundled"] is True
        assert status["ready"] is True
        assert status["zero_network"] is True

        # GET /api/atlas/preview
        preview_html = urllib.request.urlopen(f"{base}/api/atlas/preview?theme=aurora&view=atlas").read().decode("utf-8")
        assert "<!doctype html>" in preview_html.lower()
        assert "<script src=" not in preview_html
        assert "123-45-6789" not in preview_html

        # POST /api/atlas/export (save to archive)
        req_save = urllib.request.Request(
            f"{base}/api/atlas/export",
            data=json.dumps({"theme": "ocean", "view": "atlas", "download": False}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        saved = json.loads(urllib.request.urlopen(req_save).read().decode("utf-8"))
        assert saved["ok"] is True
        assert Path(saved["output"]).is_file()

        # POST /api/atlas/export (direct download)
        req_dl = urllib.request.Request(
            f"{base}/api/atlas/export",
            data=json.dumps({"theme": "violet", "view": "catalog", "download": True}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req_dl) as resp:
            assert "attachment;" in (resp.headers.get("Content-Disposition") or "")
            body = resp.read().decode("utf-8")
            assert "<script src=" not in body
    finally:
        srv.shutdown()
        srv.server_close()


def test_apply_obsidian_command_and_write_protection(tmp_path: Path) -> None:
    vault = tmp_path / "external_vault"
    (vault / ".obsidian").mkdir(parents=True)
    (vault / ".obsidian" / "appearance.json").write_text('{"theme": "obsidian"}\n', encoding="utf-8")

    dry_actions = apply_obsidian_optical_atlas(vault, dry_run=True)
    assert any("optical-atlas-ui.css" in a for a in dry_actions)
    assert not (vault / ".obsidian" / "snippets" / "optical-atlas-ui.css").exists()

    rc = vanguard_main(["apply-obsidian", str(vault)])
    assert rc == 0
    assert (vault / ".obsidian" / "snippets" / "optical-atlas-ui.css").is_file()
    assert (vault / ".obsidian" / "plugins" / "3d-graph-new" / "main.js").is_file()

    with pytest.raises(PermissionError):
        apply_obsidian_optical_atlas(Path("/home/thrym/Documents/obsidian_Main"))
