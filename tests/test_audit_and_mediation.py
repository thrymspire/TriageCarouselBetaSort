"""Tests for bipartite audit invariants and flat Obsidian Properties validation."""

from pathlib import Path

from bipartite.audit import audit_vault
from bipartite.fix_uu import fix_uu_edges
from bipartite.ingest import upsert_daily, upsert_entity, upsert_source
from bipartite.manifest import rebuild_obsidian_manifest


def test_clean_bipartite_and_flat_properties(tmp_path: Path) -> None:
    upsert_entity(tmp_path, "Entity Alpha", summary="Canonical U hub.")
    upsert_source(
        tmp_path,
        "Source One",
        entities=["Entity Alpha"],
        atomic_claims=["Claim A"],
    )
    upsert_daily(tmp_path, date_str="2026-11-29", entries=["Worked on alpha"], entities=["Entity Alpha"])
    rebuild_obsidian_manifest(tmp_path)

    report = audit_vault(tmp_path)
    assert report.is_clean(strict=True), report.format_text()
    assert len(report.errors) == 0
    assert len(report.warnings) == 0


def test_detects_nested_frontmatter_property(tmp_path: Path) -> None:
    (tmp_path / "03_Sources").mkdir(parents=True)
    (tmp_path / "03_Sources" / "Legacy.md").write_text(
        "---\ntitle: Legacy\ntype: source\ngraph_partition: V\nseaweedfs:\n  sha256: abc\n---\n\n# Legacy\n",
        encoding="utf-8",
    )
    report = audit_vault(tmp_path)
    codes = {i.code for i in report.warnings}
    assert "NESTED_FRONTMATTER_PROPERTY" in codes


def test_fix_uu_mediates_illegal_entity_link(tmp_path: Path) -> None:
    upsert_entity(tmp_path, "Alpha")
    upsert_entity(tmp_path, "Beta")
    alpha = tmp_path / "03_Entities" / "Alpha.md"
    alpha.write_text(alpha.read_text(encoding="utf-8") + "\nDirect link to [[Beta]].\n", encoding="utf-8")

    before = audit_vault(tmp_path)
    assert any(i.code == "ILLEGAL_U_U_EDGE" for i in before.errors)

    fix_rep = fix_uu_edges(tmp_path, dry_run=False)
    assert len(fix_rep.created_stubs) == 1

    after = audit_vault(tmp_path)
    assert after.is_clean(strict=False), after.format_text()
