"""Tests for Obsidian-compliant 3D Bipartite Manifest, Obsidian Bases, Live Daily, and Future Hooks."""

from datetime import date
import json
from pathlib import Path
import yaml

from bipartite.archive import bootstrap_archive_obsidian, stage_whole_directory
from bipartite.audit import audit_vault
from bipartite.manifest import MANIFEST_REL_PATH, rebuild_obsidian_manifest
from bipartite.triage import commit_triage_decision
from bipartite.vanguard import export_vault, finalize_archive, verify_vault_boundaries
from bipartite.vault import split_frontmatter


def test_obsidian_manifest_3d_bipartite_and_live_daily_compliance(tmp_path: Path) -> None:
    archive = tmp_path / "obsidian_ready_archive"
    (archive / "papers").mkdir(parents=True)
    (archive / "papers" / "bipartite_study.txt").write_text("Study on spherical bipartite layouts.", encoding="utf-8")
    (archive / "personal_diary.txt").write_text("Private note do not sync.", encoding="utf-8")

    bootstrap_archive_obsidian(archive)
    stage_whole_directory(archive)

    # Approve research doc (SeaweedFS syncable + RAG eligible)
    commit_triage_decision(
        archive,
        "papers/bipartite_study.txt",
        {
            "disposition": "approve_ingest",
            "domain": "research",
            "sensitivity": "internal",
            "retention_policy": "seaweedfs_immutable",
            "rag_policy": "rag_eligible",
        },
    )
    # Approve personal doc (Local-only + RAG blocked)
    commit_triage_decision(
        archive,
        "personal_diary.txt",
        {
            "disposition": "approve_ingest",
            "domain": "personal",
            "sensitivity": "private",
            "retention_policy": "local_only_no_sync",
            "rag_policy": "rag_blocked",
        },
    )

    receipt = finalize_archive(archive, prune_empty=True)
    assert receipt["passed"] is True
    assert receipt["ready_to_detach"] is True

    # 1. Verify Archive Manifest.md is Partition U, flat YAML, and strictly U -> V
    man_file = archive / MANIFEST_REL_PATH
    assert man_file.is_file()
    fm, body, _, err = split_frontmatter(man_file.read_text(encoding="utf-8"))
    assert err is None
    assert fm is not None
    assert fm["graph_partition"] == "U"
    assert fm["type"] == "entity"
    assert fm["entity_kind"] == "manifest"
    assert all(not isinstance(v, dict) for v in fm.values())
    assert "02_Files/Research/Document/" in body
    assert "02_Files/Personal/Document/" in body

    # 2. Strict Audit passes with ZERO errors and ZERO warnings (0 U->U, 0 V->V, 0 dangling, 0 nested YAML!)
    audit = audit_vault(archive)
    assert audit.is_clean(strict=True), audit.format_text()
    assert audit.to_dict()["edge_counts"]["illegal_u_u"] == 0
    assert audit.to_dict()["edge_counts"]["illegal_v_v"] == 0

    # 3. Verify Obsidian Bases (.base) is valid YAML
    base_cfg = yaml.safe_load((archive / "00_Archive_Index.base").read_text(encoding="utf-8"))
    assert isinstance(base_cfg, dict) and "views" in base_cfg

    # 4. Verify Live Daily readiness (today's daily anchor + daily-notes.json autorun: true)
    daily_cfg = json.loads((archive / ".obsidian" / "daily-notes.json").read_text(encoding="utf-8"))
    assert daily_cfg["autorun"] is True
    assert daily_cfg["folder"] == "01_Daily"
    today_daily = archive / "01_Daily" / f"{date.today().isoformat()}.md"
    assert today_daily.is_file()
    dfm, dbody, _, _ = split_frontmatter(today_daily.read_text(encoding="utf-8"))
    assert dfm is not None and dfm["graph_partition"] == "V" and dfm["source_kind"] == "daily"
    assert "[[Archive Manifest]]" in dbody

    # 5. Verify both 3D Graph plugins enabled in community-plugins.json
    comm = json.loads((archive / ".obsidian" / "community-plugins.json").read_text(encoding="utf-8"))
    assert "3d-graph" in comm and "3d-graph-new" in comm

    # 6. Verify Optional Future SeaweedFS Export respects seaweedfs_sync_allowed gate!
    sw = export_vault(archive, mode="seaweedfs")
    plan = json.loads(Path(sw["output"]).read_text(encoding="utf-8"))
    assert plan["object_count"] == 1  # ONLY the research doc; local_only personal doc excluded!
    assert plan["objects"][0]["organized_path"] == "02_Files/Research/Document/bipartite_study.txt"

    # 7. Verify SHA-256 tamper detection on 02_Files/
    tampered = archive / "02_Files" / "Research" / "Document" / "bipartite_study.txt"
    tampered.write_text("CORRUPTED BYTES", encoding="utf-8")
    vrep = verify_vault_boundaries(archive, verify_blobs=True, strict=True)
    assert not vrep.passed
    assert any("Hash mismatch" in e for e in vrep.blob_errors)
