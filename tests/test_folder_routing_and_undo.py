"""Tests for post-swipe folder routing, collision protection, quarantine export, and full Undo (Left/Up/Right)."""

from pathlib import Path
from PIL import Image
import pytest

from bipartite.archive import stage_whole_directory
from bipartite.triage import (
    commit_triage_decision,
    export_quarantine_folder,
    generate_triage_markup,
    list_triage_queue,
    restore_deferred_files,
    undo_triage_move,
)
from bipartite.vanguard import verify_vault_boundaries


def _make_png(path: Path, color: tuple[int, int, int]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img = Image.new("RGB", (32, 24), color=color)
    img.save(path, format="PNG")


def test_swipe_right_organizes_into_domain_media_folders_and_supports_full_undo(tmp_path: Path) -> None:
    archive = tmp_path / "archive_swipe"
    (archive / "trips").mkdir(parents=True)
    _make_png(archive / "trips" / "aurora.png", (61, 250, 255))
    (archive / "notes.txt").write_text("Quantum bipartite notes.", encoding="utf-8")

    stage_whole_directory(archive)
    q = list_triage_queue(archive)
    assert q["pending_count"] == 2

    # Preview markup before swipe shows both organized file folder and stub path
    prev = generate_triage_markup(
        archive,
        "trips/aurora.png",
        {"domain": "creative_media", "disposition": "approve_ingest", "sensitivity": "internal"},
    )
    assert prev["organized_file_path"] == "02_Files/Creative_Media/Photo/aurora.png"
    assert prev["target_path"] == "03_Sources/Creative_Media/Photo/aurora.md"

    # Swipe Right -> moves file into 02_Files/Creative_Media/Photo/ & creates flat stub in 03_Sources/Creative_Media/Photo/
    res = commit_triage_decision(
        archive,
        "trips/aurora.png",
        {"domain": "creative_media", "disposition": "approve_ingest", "sensitivity": "internal"},
    )
    assert res["ok"] is True
    assert res["organized_path"] == "02_Files/Creative_Media/Photo/aurora.png"
    assert (archive / "02_Files" / "Creative_Media" / "Photo" / "aurora.png").is_file()
    assert (archive / "03_Sources" / "Creative_Media" / "Photo" / "aurora.md").is_file()
    assert not (archive / "trips" / "aurora.png").exists()
    assert res["undo"] is not None
    assert res["undo"]["kind"] == "organize"

    # Full Undo (Z) on Right swipe -> restores file to trips/aurora.png & removes created stub!
    undone = undo_triage_move(archive, res["undo"])
    assert undone["ok"] is True
    assert undone["restored"] == "trips/aurora.png"
    assert (archive / "trips" / "aurora.png").is_file()
    assert not (archive / "02_Files" / "Creative_Media" / "Photo" / "aurora.png").exists()
    assert not (archive / "03_Sources" / "Creative_Media" / "Photo" / "aurora.md").exists()


def test_collision_safety_for_same_filename_different_bytes(tmp_path: Path) -> None:
    archive = tmp_path / "archive_collide"
    (archive / "a").mkdir(parents=True)
    (archive / "b").mkdir(parents=True)
    (archive / "a" / "report.txt").write_text("First version of report.", encoding="utf-8")
    (archive / "b" / "report.txt").write_text("Second distinct version of report.", encoding="utf-8")

    stage_whole_directory(archive)
    r1 = commit_triage_decision(archive, "a/report.txt", {"domain": "research", "disposition": "approve_ingest"})
    r2 = commit_triage_decision(archive, "b/report.txt", {"domain": "research", "disposition": "approve_ingest"})
    assert r1["organized_path"] != r2["organized_path"]
    assert r1["markup_path"] != r2["markup_path"]
    assert (archive / r1["organized_path"]).is_file()
    assert (archive / r2["organized_path"]).is_file()
    assert verify_vault_boundaries(archive, verify_blobs=True, strict=True).passed


def test_quarantine_defer_restore_and_uncompressed_export(tmp_path: Path) -> None:
    archive = tmp_path / "archive_sensitive"
    archive.mkdir()
    (archive / "tax_2025_w2.txt").write_text("SSN 123-45-6789 sensitive", encoding="utf-8")
    (archive / "maybe_later.txt").write_text("Defer me.", encoding="utf-8")

    stage_whole_directory(archive)

    # Swipe Left -> Quarantine Sensitive
    q_res = commit_triage_decision(
        archive,
        "tax_2025_w2.txt",
        {"disposition": "quarantine_sensitive", "sensitivity": "strictly_confidential"},
    )
    assert q_res["disposition"] == "quarantine_sensitive"
    assert (archive / q_res["moved_to"]).is_file()
    assert (archive / q_res["markup_path"]).is_file()
    # Redacted receipt must NEVER leak raw file contents
    receipt_txt = (archive / q_res["markup_path"]).read_text(encoding="utf-8")
    assert "123-45-6789" not in receipt_txt

    # Swipe Up -> Defer & Restore
    d_res = commit_triage_decision(archive, "maybe_later.txt", {"disposition": "defer_hold"})
    assert (archive / d_res["moved_to"]).is_file()
    restored_count = restore_deferred_files(archive)
    assert restored_count == 1
    assert list_triage_queue(archive)["pending_count"] == 1

    # Uncompressed external export (NO zip)
    ext_dest = tmp_path / "external_private"
    ext_dest.mkdir()
    exp = export_quarantine_folder(archive, str(ext_dest))
    assert exp["zipped"] is False
    assert exp["moved_count"] == 1
    assert Path(exp["destination"]).is_dir()

    # Refuses exporting inside the archive itself
    with pytest.raises(ValueError):
        export_quarantine_folder(archive, str(archive))


def test_stage_trash_for_manual_backend_delete_and_undo(tmp_path: Path) -> None:
    import json
    from bipartite.archive import scan_open_directory
    from bipartite.audit import audit_vault
    from bipartite.triage import restore_trashed_files

    archive = tmp_path / "archive_trash"
    (archive / "junk").mkdir(parents=True)
    junk_file = archive / "junk" / "old_temp_copy.txt"
    junk_file.write_text("obsolete scratch file", encoding="utf-8")

    stage_whole_directory(archive)

    # Stage for manual trash (never permanently deleted!)
    res = commit_triage_decision(
        archive,
        "junk/old_temp_copy.txt",
        {"disposition": "stage_trash", "reviewer_notes": "Duplicate temp file"},
    )
    assert res["ok"] is True
    assert res["disposition"] == "stage_trash"
    assert res["moved_to"].startswith("_trash/")
    assert (archive / res["moved_to"]).is_file()
    assert not junk_file.exists()

    # Ledger recorded for manual backend review
    ledger = archive / "_trash" / "_trash_manifest.jsonl"
    assert ledger.is_file()
    row = json.loads(ledger.read_text(encoding="utf-8").splitlines()[0])
    assert row["original_path"] == "junk/old_temp_copy.txt"
    assert row["reviewer_notes"] == "Duplicate temp file"

    # Excluded from open-dir scan and passes strict Obsidian bipartite audit
    assert scan_open_directory(archive)["file_count"] == 0
    assert list_triage_queue(archive)["trashed_count"] == 1
    assert audit_vault(archive).is_clean(strict=True)

    # Undo (Z) restores it cleanly to exact original path
    undone = undo_triage_move(archive, res["undo"])
    assert undone["ok"] is True
    assert undone["restored"] == "junk/old_temp_copy.txt"
    assert junk_file.is_file()

    # Re-stage to trash and test bulk restore_trashed_files
    commit_triage_decision(archive, "junk/old_temp_copy.txt", {"disposition": "stage_trash"})
    assert list_triage_queue(archive)["trashed_count"] == 1
    assert restore_trashed_files(archive) == 1
    assert list_triage_queue(archive)["trashed_count"] == 0

