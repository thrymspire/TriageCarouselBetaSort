"""Tests for Save Position & Zero-Hover Pickup Resume (archive checkpoint + tool-local bookmark + HUD API)."""

import json
import threading
import urllib.request
from pathlib import Path
import pytest

from bipartite.archive import (
    clear_pickup_position,
    load_saved_pickup_state,
    resolve_pickup_resume,
    save_pickup_position,
    stage_whole_directory,
)
from bipartite.hud import create_hud_server


def test_save_and_resume_position_no_hover(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    # Isolate tool-local pickup bookmark to tmp_path so real user config stays untouched
    state_dir = tmp_path / "vanguard_state"
    monkeypatch.setenv("VANGUARD_STATE_DIR", str(state_dir))

    archive = tmp_path / "pickup_archive"
    archive.mkdir()
    for i in range(6):
        (archive / f"file_{i:02d}.txt").write_text(f"Document {i}", encoding="utf-8")

    stage_whole_directory(archive)

    # Save exact position at card #4 (file_03.txt)
    saved = save_pickup_position(
        target_root=archive,
        current_rel_path="file_03.txt",
        window_offset=3,
        subdir_filter="",
        decision_defaults={"domain": "engineering", "sensitivity": "internal"},
        note="Midway through archive",
    )
    assert saved["ok"] is True
    assert (archive / "_catalog" / "pickup_checkpoint.json").is_file()
    assert (state_dir / "pickup_state.json").is_file()

    # Load tool-local saved state without passing archive path
    st = load_saved_pickup_state()
    assert st["has_saved"] is True
    assert st["latest"]["archive_name"] == "pickup_archive"
    assert st["latest"]["current_rel_path"] == "file_03.txt"
    assert st["latest"]["window_offset"] == 3

    # Resume with ZERO hover path (target_root=None)
    resumed = resolve_pickup_resume(None)
    assert resumed["ok"] is True
    assert Path(resumed["target_root"]) == archive.resolve()
    assert resumed["current_rel_path"] == "file_03.txt"
    assert resumed["resume_offset"] == 3
    assert resumed["decision_defaults"]["domain"] == "engineering"

    # Clear pickup bookmark cleanly
    cleared = clear_pickup_position(archive)
    assert cleared["ok"] is True
    assert load_saved_pickup_state()["has_saved"] is False


def test_hud_save_detach_and_zero_hover_resume_api(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("VANGUARD_STATE_DIR", str(tmp_path / "hud_state"))

    archive = tmp_path / "hud_pickup_archive"
    archive.mkdir()
    for i in range(5):
        (archive / f"note_{i:02d}.txt").write_text(f"Body {i}", encoding="utf-8")

    stage_whole_directory(archive)

    # Start attached to archive, save position at note_02.txt + detach, then resume with NO target path!
    server = create_hud_server(vault_root=archive, host="127.0.0.1", port=0)
    _, port = server.server_address[0], server.server_address[1]
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()
    base = f"http://127.0.0.1:{port}"
    try:
        # 1. Save position & detach
        req = urllib.request.Request(
            f"{base}/api/archive/save-position",
            data=json.dumps({
                "current_rel_path": "note_02.txt",
                "window_offset": 2,
                "decision_defaults": {"domain": "operations"},
                "detach": True,
            }).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req) as r:
            res = json.loads(r.read().decode("utf-8"))
            assert res["ok"] is True
            assert res["detached"] is True

        # 2. Verify HUD is now unattached, yet saved_pickup is advertised
        with urllib.request.urlopen(f"{base}/api/status") as r:
            st = json.loads(r.read().decode("utf-8"))
            assert st["attached"] is False
            assert st["saved_pickup"]["has_saved"] is True

        # 3. POST /api/archive/resume with empty body (ZERO hover path!) -> re-attaches at exact card #3
        req = urllib.request.Request(
            f"{base}/api/archive/resume",
            data=b"{}",
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req) as r:
            resumed = json.loads(r.read().decode("utf-8"))
            assert resumed["ok"] is True
            assert resumed["current_rel_path"] == "note_02.txt"
            assert resumed["resume_offset"] == 2

        # 4. Queue at resume_offset starts directly on note_02.txt!
        with urllib.request.urlopen(f"{base}/api/triage/queue?limit=25&offset=2") as r:
            q = json.loads(r.read().decode("utf-8"))
            assert q["queue"][0]["rel_path"] == "note_02.txt"
    finally:
        server.shutdown()
        server.server_close()
