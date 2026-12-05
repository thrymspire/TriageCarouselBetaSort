"""Tests for Passive Archive Hover, Whole-Directory Staging, Containment Guards, and Finalize."""

from pathlib import Path
import pytest

from bipartite.archive import (
    TOOL_ROOT,
    bootstrap_archive_obsidian,
    scan_open_directory,
    stage_whole_directory,
    validate_target_archive,
)
from bipartite.vanguard import batch_organize_staged, finalize_archive, verify_vault_boundaries


def _create_messy_archive(root: Path) -> Path:
    (root / "legacy_docs" / "2025").mkdir(parents=True)
    (root / "photos").mkdir(parents=True)
    (root / "private").mkdir(parents=True)

    (root / "root_note.txt").write_text("Loose root note for research.", encoding="utf-8")
    (root / "legacy_docs" / "2025" / "architecture.html").write_text(
        "<html><head><title>Arch Spec</title></head><body><h1>Bipartite Design</h1><p>Passive organizer.</p></body></html>",
        encoding="utf-8",
    )
    (root / "legacy_docs" / "2025" / "script.py").write_text("print('hello vanguard')\n", encoding="utf-8")
    (root / "private" / "my_passport_scan.txt").write_text("passport sensitive placeholder", encoding="utf-8")
    return root


def test_hover_blocks_system_roots_protected_vault_and_self() -> None:
    with pytest.raises(ValueError):
        validate_target_archive("/")
    with pytest.raises(ValueError):
        validate_target_archive("/etc")
    with pytest.raises(ValueError):
        validate_target_archive("/home/thrym/Documents/obsidian_Main")
    with pytest.raises(ValueError):
        validate_target_archive("/home/thrym/Documents/obsidian_Main/Subfolder")
    with pytest.raises(ValueError):
        validate_target_archive(TOOL_ROOT)


def test_bootstrap_injects_obsidian_only_zero_tool_code(tmp_path: Path) -> None:
    archive = _create_messy_archive(tmp_path / "messy_archive")
    created = bootstrap_archive_obsidian(archive)
    assert created
    assert (archive / ".obsidian" / "app.json").exists()
    assert (archive / ".obsidian" / "daily-notes.json").exists()
    assert (archive / ".obsidian" / "community-plugins.json").exists()
    assert (archive / ".obsidian" / "plugins" / "3d-graph" / "data.json").exists()
    assert (archive / ".obsidian" / "plugins" / "3d-graph-new" / "data.json").exists()
    assert (archive / ".obsidian" / "snippets" / "vanguard-bipartite-3d-pulse.css").exists()
    assert (archive / "00_Archive_Index.base").exists()
    # Zero manipulator tool code inside the archive!
    assert not (archive / "tools").exists()
    assert not (archive / "pyproject.toml").exists()
    assert not (archive / "vanguard").exists()


def test_stage_whole_open_directory_in_place_and_finalize(tmp_path: Path) -> None:
    archive = _create_messy_archive(tmp_path / "open_archive")
    scan = scan_open_directory(archive)
    assert scan["file_count"] == 4
    assert scan["folder_count"] >= 2

    staged = stage_whole_directory(archive)
    assert staged["newly_staged"] == 4
    assert staged["total_staged"] == 4
    # In-place staging must NOT move or copy files yet
    assert (archive / "root_note.txt").exists()
    assert (archive / "legacy_docs" / "2025" / "script.py").exists()

    # Batch organize safe files (sensitive passport file must be skipped for manual swipe!)
    org = batch_organize_staged(archive)
    assert org["organized_count"] == 3
    assert org["skipped_sensitive_count"] == 1
    assert "private/my_passport_scan.txt" in org["skipped_sensitive"]

    # Verify files moved into 02_Files/<Domain>/<MediaClass>/
    assert not (archive / "legacy_docs" / "2025" / "script.py").exists()
    assert (archive / "02_Files" / "Engineering" / "Code" / "script.py").exists()
    assert (archive / "02_Files" / "Research" / "HTML" / "architecture.html").exists()
    assert (archive / "02_Files" / "Research" / "Document" / "root_note.txt").exists()

    # Finalize with prune_empty -> empty legacy_docs/2025 & legacy_docs should be pruned, private/ kept!
    receipt = finalize_archive(archive, prune_empty=True)
    assert receipt["passed"], receipt
    assert receipt["ready_to_detach"] is True
    assert receipt["daily_ready"] is True
    assert not (archive / "legacy_docs").exists()
    assert (archive / "private" / "my_passport_scan.txt").exists()

    # Verify all 5 boundaries pass strictly
    vrep = verify_vault_boundaries(archive, verify_blobs=True, strict=True)
    assert vrep.passed, vrep.format_text()
    assert vrep.files_hashed == 3


def test_large_archive_windowed_triage_queue_is_fast(tmp_path: Path) -> None:
    import time
    from bipartite.triage import list_triage_queue

    archive = tmp_path / "large_archive"
    for folder_i in range(6):
        sub = archive / f"batch_{folder_i}"
        sub.mkdir(parents=True)
        for file_i in range(20):
            (sub / f"doc_{folder_i}_{file_i:02d}.txt").write_text(
                f"Sample content {folder_i}-{file_i}", encoding="utf-8"
            )
    # Also create a .venv dir that MUST be pruned and never scanned
    (archive / ".venv" / "lib").mkdir(parents=True)
    (archive / ".venv" / "lib" / "ignored.py").write_text("x = 1\n", encoding="utf-8")

    staged = stage_whole_directory(archive)
    assert staged["total_staged"] == 120

    t0 = time.monotonic()
    q = list_triage_queue(archive, limit=25, offset=0, deep_limit=3)
    elapsed = time.monotonic() - t0
    assert q["pending_count"] == 120
    assert len(q["queue"]) == 25
    assert q["queue"][0]["sha256"] != ""  # Top card deeply extracted
    assert q["queue"][5]["sha256"] == ""  # Later window cards lightweight for instant load
    assert elapsed < 2.0, f"Windowed queue took too long: {elapsed:.2f}s"

