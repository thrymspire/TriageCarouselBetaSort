"""Bipartite graph structural auditor, Obsidian Properties validator, and vault statistics."""

from __future__ import annotations

from collections import Counter
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

from .vault import VaultIndex, VaultNote, WikiLinkMatch

DEFAULT_MAX_STUB_KB = 64


@dataclass(frozen=True)
class AuditIssue:
    severity: str  # "error" | "warning"
    code: str
    file: str
    line: int | None
    message: str
    target_file: str | None = None
    raw_link: str | None = None


@dataclass(frozen=True)
class GraphEdge:
    source_file: str
    source_partition: str
    target_file: str
    target_partition: str
    line: int
    raw_link: str

    @property
    def is_bipartite(self) -> bool:
        return self.source_partition != self.target_partition


@dataclass
class AuditReport:
    vault_root: str
    notes_scanned: int
    partition_counts: dict[str, int]
    edges: list[GraphEdge] = field(default_factory=list)
    issues: list[AuditIssue] = field(default_factory=list)

    @property
    def errors(self) -> list[AuditIssue]:
        return [i for i in self.issues if i.severity == "error"]

    @property
    def warnings(self) -> list[AuditIssue]:
        return [i for i in self.issues if i.severity == "warning"]

    def is_clean(self, strict: bool = False) -> bool:
        if strict:
            return len(self.issues) == 0
        return len(self.errors) == 0

    def to_dict(self) -> dict[str, Any]:
        return {
            "vault_root": self.vault_root,
            "notes_scanned": self.notes_scanned,
            "partition_counts": self.partition_counts,
            "edge_counts": {
                "total": len(self.edges),
                "valid_bipartite": sum(1 for e in self.edges if e.is_bipartite),
                "illegal_u_u": sum(
                    1 for e in self.edges if e.source_partition == "U" and e.target_partition == "U"
                ),
                "illegal_v_v": sum(
                    1 for e in self.edges if e.source_partition == "V" and e.target_partition == "V"
                ),
            },
            "error_count": len(self.errors),
            "warning_count": len(self.warnings),
            "issues": [asdict(i) for i in self.issues],
        }

    def format_text(self) -> str:
        lines = [
            f"Bipartite Audit Report — {self.vault_root}",
            f"  Notes scanned : {self.notes_scanned} "
            f"(U/Entities={self.partition_counts.get('03_Entities', 0)}, "
            f"V/Sources={self.partition_counts.get('03_Sources', 0)}, "
            f"V/Daily={self.partition_counts.get('01_Daily', 0)})",
            f"  Edges resolved: {len(self.edges)} "
            f"(valid U<->V={sum(1 for e in self.edges if e.is_bipartite)}, "
            f"illegal={sum(1 for e in self.edges if not e.is_bipartite)})",
            f"  Findings      : {len(self.errors)} error(s), {len(self.warnings)} warning(s)",
        ]
        if self.issues:
            lines.append("")
            for issue in self.issues:
                loc = f"{issue.file}:{issue.line}" if issue.line else issue.file
                lines.append(f"  [{issue.severity.upper():7}] {issue.code} @ {loc} — {issue.message}")
        else:
            lines.append("  Status        : PASS (strict bipartite + Obsidian Properties invariant holds)")
        return "\n".join(lines)


def _check_obsidian_flat_properties(note: VaultNote, issues: list[AuditIssue]) -> None:
    """Validate Obsidian Properties compliance: top-level YAML keys must be scalars or flat lists."""
    if not note.frontmatter:
        return
    for key, val in note.frontmatter.items():
        if isinstance(val, dict):
            issues.append(
                AuditIssue(
                    severity="warning",
                    code="NESTED_FRONTMATTER_PROPERTY",
                    file=note.rel_path,
                    line=1,
                    message=(
                        f"Property '{key}' is a nested YAML mapping; Obsidian Properties expects "
                        "flat scalars or lists of scalars."
                    ),
                )
            )
        elif isinstance(val, list) and any(isinstance(item, (dict, list)) for item in val):
            issues.append(
                AuditIssue(
                    severity="warning",
                    code="NESTED_FRONTMATTER_PROPERTY",
                    file=note.rel_path,
                    line=1,
                    message=(
                        f"Property '{key}' contains nested structures inside a list; Obsidian Properties "
                        "expects flat scalar lists."
                    ),
                )
            )


def _check_note_metadata(
    note: VaultNote,
    max_stub_bytes: int,
    issues: list[AuditIssue],
) -> None:
    if note.frontmatter_error:
        issues.append(
            AuditIssue(
                severity="error",
                code="INVALID_FRONTMATTER",
                file=note.rel_path,
                line=1,
                message=note.frontmatter_error,
            )
        )
        return

    if note.frontmatter is None:
        issues.append(
            AuditIssue(
                severity="error",
                code="MISSING_FRONTMATTER",
                file=note.rel_path,
                line=1,
                message="Markdown file is missing required YAML frontmatter.",
            )
        )
        return

    if note.expected_partition and note.declared_partition != note.expected_partition:
        issues.append(
            AuditIssue(
                severity="error",
                code="PARTITION_MISMATCH",
                file=note.rel_path,
                line=1,
                message=(
                    f"Expected graph_partition: {note.expected_partition} in {note.folder}/, "
                    f"found {note.declared_partition!r}."
                ),
            )
        )

    if note.expected_type and note.declared_type != note.expected_type:
        issues.append(
            AuditIssue(
                severity="error",
                code="TYPE_MISMATCH",
                file=note.rel_path,
                line=1,
                message=(
                    f"Expected type: {note.expected_type} in {note.folder}/, "
                    f"found {note.declared_type!r}."
                ),
            )
        )

    _check_obsidian_flat_properties(note, issues)

    if note.folder == "03_Sources" and note.size_bytes > max_stub_bytes:
        issues.append(
            AuditIssue(
                severity="warning",
                code="OVERSIZED_SOURCE_STUB",
                file=note.rel_path,
                line=None,
                message=(
                    f"Source stub is {note.size_bytes} bytes (limit: {max_stub_bytes} bytes). "
                    "Keep 03_Sources stubs lightweight to lock 3D WebGL at 60 FPS."
                ),
            )
        )


def _check_link(
    note: VaultNote,
    link: WikiLinkMatch,
    index: VaultIndex,
    edges: list[GraphEdge],
    issues: list[AuditIssue],
) -> None:
    target = index.resolve(link.target)
    if target is None:
        issues.append(
            AuditIssue(
                severity="warning",
                code="DANGLING_LINK",
                file=note.rel_path,
                line=link.line_no,
                message=f"Unresolved wikilink {link.raw} (no matching note in U or V partitions).",
                raw_link=link.raw,
            )
        )
        return

    src_part = note.effective_partition or "?"
    dst_part = target.effective_partition or "?"

    edge = GraphEdge(
        source_file=note.rel_path,
        source_partition=src_part,
        target_file=target.rel_path,
        target_partition=dst_part,
        line=link.line_no,
        raw_link=link.raw,
    )
    edges.append(edge)

    if src_part == "U" and dst_part == "U":
        issues.append(
            AuditIssue(
                severity="error",
                code="ILLEGAL_U_U_EDGE",
                file=note.rel_path,
                line=link.line_no,
                message=(
                    f"Illegal U -> U link {link.raw} to {target.rel_path}. "
                    "Bridge entities via a Partition V mediation/source node."
                ),
                target_file=target.rel_path,
                raw_link=link.raw,
            )
        )
    elif src_part == "V" and dst_part == "V":
        issues.append(
            AuditIssue(
                severity="error",
                code="ILLEGAL_V_V_EDGE",
                file=note.rel_path,
                line=link.line_no,
                message=(
                    f"Illegal V -> V link {link.raw} to {target.rel_path}. "
                    "Sources/Daily notes must link strictly outward to 03_Entities/ (Partition U)."
                ),
                target_file=target.rel_path,
                raw_link=link.raw,
            )
        )


def audit_vault(vault_root: Path, max_stub_kb: int = DEFAULT_MAX_STUB_KB) -> AuditReport:
    """Run full bipartite & Obsidian Properties audit across 03_Entities/, 03_Sources/, and 01_Daily/."""
    index = VaultIndex.scan(vault_root)
    max_stub_bytes = max_stub_kb * 1024
    issues: list[AuditIssue] = []
    edges: list[GraphEdge] = []
    counts = Counter(note.folder for note in index.notes)

    for note in index.notes:
        _check_note_metadata(note, max_stub_bytes, issues)
        for link in note.links:
            _check_link(note, link, index, edges, issues)

    return AuditReport(
        vault_root=str(vault_root.resolve()),
        notes_scanned=len(index.notes),
        partition_counts={
            "03_Entities": counts.get("03_Entities", 0),
            "03_Sources": counts.get("03_Sources", 0),
            "01_Daily": counts.get("01_Daily", 0),
        },
        edges=edges,
        issues=issues,
    )


def compute_stats(vault_root: Path, max_stub_kb: int = DEFAULT_MAX_STUB_KB) -> dict[str, Any]:
    """Compute vault topology metrics and top Partition U entity hubs."""
    report = audit_vault(vault_root, max_stub_kb=max_stub_kb)
    index = VaultIndex.scan(vault_root)

    in_degree: Counter[str] = Counter()
    v_to_u = 0
    u_to_v = 0
    for edge in report.edges:
        if edge.source_partition == "V" and edge.target_partition == "U":
            v_to_u += 1
            in_degree[edge.target_file] += 1
        elif edge.source_partition == "U" and edge.target_partition == "V":
            u_to_v += 1

    source_sizes = [n.size_bytes for n in index.notes if n.folder == "03_Sources"]
    max_source_bytes = max(source_sizes, default=0)

    return {
        "vault_root": report.vault_root,
        "partitions": {
            "U_entities": report.partition_counts["03_Entities"],
            "V_sources": report.partition_counts["03_Sources"],
            "V_daily": report.partition_counts["01_Daily"],
        },
        "edges": {
            "V_to_U": v_to_u,
            "U_to_V": u_to_v,
            "illegal_U_U": sum(1 for i in report.issues if i.code == "ILLEGAL_U_U_EDGE"),
            "illegal_V_V": sum(1 for i in report.issues if i.code == "ILLEGAL_V_V_EDGE"),
            "dangling": sum(1 for i in report.issues if i.code == "DANGLING_LINK"),
            "nested_properties": sum(1 for i in report.issues if i.code == "NESTED_FRONTMATTER_PROPERTY"),
        },
        "top_entity_hubs": [
            {"entity": path, "provenance_in_degree": deg}
            for path, deg in in_degree.most_common(10)
        ],
        "largest_source_stub_bytes": max_source_bytes,
        "bipartite_valid": report.is_clean(strict=False),
        "obsidian_compliant": report.is_clean(strict=True),
    }
