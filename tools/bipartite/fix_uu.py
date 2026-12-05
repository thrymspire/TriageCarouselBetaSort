"""Automatic remediation converting illegal U -> U edges into mediated U <-> V <-> U bridges."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date
from pathlib import Path

from .vault import VaultIndex, VaultNote, WikiLinkMatch, render_markdown, safe_filename


@dataclass(frozen=True)
class PlannedMediation:
    source_entity: str
    target_entity: str
    mediation_rel_path: str
    mediation_stem: str
    line_no: int
    original_link: str
    replacement_link: str
    context_line: str


@dataclass
class FixReport:
    dry_run: bool
    mediations: list[PlannedMediation] = field(default_factory=list)
    created_stubs: list[str] = field(default_factory=list)
    updated_entities: list[str] = field(default_factory=list)

    def format_text(self) -> str:
        mode = "DRY-RUN" if self.dry_run else "APPLIED"
        if not self.mediations:
            return f"[{mode}] No illegal U -> U edges found. Vault is already mediated."

        lines = [
            f"[{mode}] Found {len(self.mediations)} illegal U -> U edge(s) to mediate:",
        ]
        for med in self.mediations:
            lines.append(
                f"  - {med.source_entity}:{med.line_no}  "
                f"{med.original_link}  ==>  {med.replacement_link}  "
                f"(via {med.mediation_rel_path})"
            )
        if not self.dry_run:
            lines.append(
                f"\nCreated/updated {len(self.created_stubs)} mediation stub(s) in 03_Sources/ "
                f"and rewrote {len(self.updated_entities)} entity note(s)."
            )
        else:
            lines.append("\nRun with --apply to write mediation stubs and rewrite entity links.")
        return "\n".join(lines)


def _mediation_stem(entity_a: str, entity_b: str) -> str:
    first, second = sorted([safe_filename(entity_a), safe_filename(entity_b)], key=str.lower)
    return f"MED_{first}__{second}"


def _build_mediation_note(
    entity_a: str,
    entity_b: str,
    contexts: list[tuple[str, str]],
    today: str,
) -> str:
    first, second = sorted([entity_a, entity_b], key=str.lower)
    title = f"Mediation: {first} <-> {second}"
    frontmatter = {
        "title": title,
        "type": "source",
        "graph_partition": "V",
        "source_kind": "mediation",
        "created": today,
        "mediation_reason": "Auto-converted illegal U -> U link into bipartite U <-> V <-> U bridge",
        "mediated_entities": [first, second],
        "tags": ["partition/V", "source/mediation", "auto-mediated"],
    }

    context_lines = []
    for src_name, snippet in contexts:
        clean_snippet = snippet.strip().replace("[[", "").replace("]]", "")
        context_lines.append(f"- Captured from `{src_name}`: {clean_snippet}")

    body_lines = [
        f"# {title}",
        "",
        "## Mediated Provenance Context",
        *context_lines,
        "",
        "## Connected Entities (Partition U)",
        f"- [[{first}]]",
        f"- [[{second}]]",
        "",
    ]
    return render_markdown(frontmatter, "\n".join(body_lines))


def fix_uu_edges(
    vault_root: Path,
    dry_run: bool = True,
    today_iso: str | None = None,
) -> FixReport:
    """Detect all U -> U edges and convert them into mediated U <-> V <-> U bridges."""
    index = VaultIndex.scan(vault_root)
    today = today_iso or date.today().isoformat()
    report = FixReport(dry_run=dry_run)

    # Group replacements per entity note and contexts per mediation stub
    replacements_by_note: dict[Path, list[tuple[WikiLinkMatch, str]]] = {}
    note_by_path: dict[Path, VaultNote] = {}
    contexts_by_med: dict[str, tuple[str, str, list[tuple[str, str]]]] = {}

    for note in index.notes:
        if note.effective_partition != "U":
            continue
        for link in note.links:
            target = index.resolve(link.target)
            if target is None or target.effective_partition != "U":
                continue
            if target.path == note.path:
                continue

            med_stem = _mediation_stem(note.stem, target.stem)
            med_rel = f"03_Sources/{med_stem}.md"
            display_label = link.alias or target.title
            replacement = f"[[{med_stem}|{display_label}]]"

            report.mediations.append(
                PlannedMediation(
                    source_entity=note.rel_path,
                    target_entity=target.rel_path,
                    mediation_rel_path=med_rel,
                    mediation_stem=med_stem,
                    line_no=link.line_no,
                    original_link=link.raw,
                    replacement_link=replacement,
                    context_line=link.line_text,
                )
            )

            note_by_path[note.path] = note
            replacements_by_note.setdefault(note.path, []).append((link, replacement))

            if med_stem not in contexts_by_med:
                contexts_by_med[med_stem] = (note.stem, target.stem, [])
            contexts_by_med[med_stem][2].append((note.stem, link.line_text))

    if dry_run or not report.mediations:
        return report

    sources_dir = vault_root / "03_Sources"
    sources_dir.mkdir(parents=True, exist_ok=True)

    # Write mediation Partition V stubs
    for med_stem, (ent_a, ent_b, contexts) in sorted(contexts_by_med.items()):
        med_path = sources_dir / f"{med_stem}.md"
        content = _build_mediation_note(ent_a, ent_b, contexts, today=today)
        med_path.write_text(content, encoding="utf-8")
        report.created_stubs.append(med_path.relative_to(vault_root).as_posix())

    # Surgically rewrite body links in reverse offset order so offsets remain exact
    for note_path, edits in replacements_by_note.items():
        note = note_by_path[note_path]
        raw_text = note_path.read_text(encoding="utf-8")
        prefix = raw_text[: note.body_offset]
        body = note.body
        for match, replacement in sorted(edits, key=lambda item: item[0].body_start, reverse=True):
            body = body[: match.body_start] + replacement + body[match.body_end :]
        note_path.write_text(prefix + body, encoding="utf-8")
        report.updated_entities.append(note.rel_path)

    return report
